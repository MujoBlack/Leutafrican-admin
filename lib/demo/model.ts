/**
 * A small in-memory stand-in for the Mongoose calls this dashboard makes, used
 * only in demo mode. Changes last until the development server restarts.
 */
import type { Model } from "mongoose";

import { createDemoData } from "./data";

type Doc = Record<string, any>;
type Populate = { path: string };

const store = globalThis as typeof globalThis & {
  demoData?: ReturnType<typeof createDemoData>;
};

const table = (name: string) => (store.demoData ??= createDemoData())[name];

const matchesValue = (value: any, test: any): boolean => {
  if (test instanceof RegExp) {
    return [value].flat().some((item) => test.test(String(item)));
  }
  if (test && typeof test === "object") {
    if ("$regex" in test) {
      return new RegExp(test.$regex, test.$options).test(String(value));
    }
    if ("$in" in test) return test.$in.some((item: any) => matchesValue(value, item));
    if ("$ne" in test) return !matchesValue(value, test.$ne);
  }
  return Array.isArray(value) ? value.includes(test) : value === test;
};

const matches = (doc: Doc, filter: Doc): boolean =>
  Object.entries(filter).every(([key, test]) =>
    key === "$or"
      ? test.some((option: Doc) => matches(doc, option))
      : matchesValue(doc[key], test)
  );

const applyUpdate = (doc: Doc, { $push, $pull, ...fields }: Doc) => {
  Object.assign(doc, fields, { updatedAt: new Date() });
  for (const key in $push) doc[key].push($push[key]);
  for (const key in $pull) {
    doc[key] = doc[key].filter((item: any) => item !== $pull[key]);
  }
};

const lookUp = (name: string, id: string) =>
  table(name).find((doc) => doc._id === id) ?? null;

const populateDoc = (doc: Doc, path: string): Doc => {
  if (path === "products.product") {
    return {
      ...doc,
      products: doc.products.map((item: Doc) => ({
        ...item,
        product: lookUp("Product", item.product),
      })),
    };
  }
  const name = path === "collections" ? "Collection" : "Product";
  return {
    ...doc,
    [path]: doc[path].map((id: string) => lookUp(name, id)).filter(Boolean),
  };
};

/** Mimics a Mongoose query: it can be chained, and awaited at any point. */
const query = <T extends Doc | null | Doc[]>(result: T) => {
  const chain = {
    sort: () =>
      query(
        [...(result as Doc[])].sort((a, b) => b.createdAt - a.createdAt) as unknown as T
      ),
    populate: ({ path }: Populate) =>
      query(
        (Array.isArray(result)
          ? result.map((doc) => populateDoc(doc, path))
          : result && populateDoc(result, path)) as T
      ),
    then: (resolve: (value: T) => unknown, reject?: (reason: unknown) => unknown) =>
      Promise.resolve(result).then(resolve, reject),
  };
  return chain;
};

export const demoModel = (name: string) => {
  // Real documents save themselves; here the object is already the stored one.
  const withSave = (doc: Doc | null) => {
    if (doc && !doc.save) {
      Object.defineProperty(doc, "save", { value: async () => doc });
    }
    return doc;
  };

  const model = {
    find: (filter: Doc = {}) =>
      query(table(name).filter((doc) => matches(doc, filter))),
    findOne: (filter: Doc) =>
      query(withSave(table(name).find((doc) => matches(doc, filter)) ?? null)),
    findById: (id: string) => query(withSave(lookUp(name, id))),
    create: async (data: Doc) => {
      const now = new Date();
      const doc = {
        ...(name === "Collection" ? { products: [] } : {}),
        ...data,
        _id: crypto.randomUUID().replaceAll("-", "").slice(0, 24),
        createdAt: now,
        updatedAt: now,
      };
      table(name).push(doc);
      return withSave(doc);
    },
    findByIdAndUpdate: (id: string, update: Doc) => {
      const doc = lookUp(name, id);
      if (doc) applyUpdate(doc, update);
      return query(withSave(doc));
    },
    findByIdAndDelete: async (id: string) => {
      const index = table(name).findIndex((doc) => doc._id === id);
      return index < 0 ? null : table(name).splice(index, 1)[0];
    },
    updateMany: async (filter: Doc, update: Doc) => {
      table(name)
        .filter((doc) => matches(doc, filter))
        .forEach((doc) => applyUpdate(doc, update));
    },
  };

  return model as unknown as Model<any>;
};
