import "server-only";

import {
  createMongoDatabase,
  type MongoDatabase,
} from "@yasserzakywafaa/server-core";
import {
  type Document,
  type Filter,
  type InferIdType,
  ObjectId,
  type OptionalUnlessRequiredId,
  type WithId,
} from "mongodb";

import serverConfig from "../config";
import { DBCollectionsEnum, DBNamesEnum } from "../types/database";
import type { User } from "../types/user";

export { DBCollectionsEnum, DBNamesEnum };

const { IS_DEV, MONGODB_URI_DEV, IS_PROD, MONGODB_URI_PROD, MONGODB_URI } =
  serverConfig;

const getMongoDbUri = (): string => {
  if (IS_DEV && MONGODB_URI_DEV) {
    return MONGODB_URI_DEV;
  }
  if (IS_PROD && MONGODB_URI_PROD) {
    return MONGODB_URI_PROD;
  }
  return MONGODB_URI;
};

const getDatabaseName = (): string => {
  return IS_DEV ? DBNamesEnum.TALEPOD_DEV : DBNamesEnum.TALEPOD_PROD;
};

let mongoDatabase: MongoDatabase<DBCollectionsEnum> | undefined;
let indexesEnsured = false;

const ensureIndexes = async (
  db: Awaited<ReturnType<MongoDatabase<DBCollectionsEnum>["connect"]>>,
): Promise<void> => {
  if (indexesEnsured) {
    return;
  }

  for (const collectionName of Object.values(DBCollectionsEnum)) {
    const existing = await db
      .listCollections({ name: collectionName })
      .toArray();
    if (existing.length === 0) {
      await db.createCollection(collectionName);
    }
  }

  const users = db.collection(DBCollectionsEnum.users);
  await users.createIndex({ email: 1 });
  await users.createIndex({ userId: 1 });
  await users.createIndex({ phoneNumber: 1 }, { sparse: true, unique: true });
  await users.createIndex({ createdAt: -1 });
  await users.createIndex({ status: 1 });
  await users.createIndex({ role: 1 });

  const main = db.collection(DBCollectionsEnum.main_collection);
  await main.createIndex({ userId: 1 });
  await main.createIndex({ createdAt: -1 });

  indexesEnsured = true;
};

const getMongoDatabase = (): MongoDatabase<DBCollectionsEnum> => {
  const uri = getMongoDbUri();
  if (!uri) {
    throw new Error(
      "MongoDB URI is required. Set MONGODB_URI, MONGODB_URI_DEV, or MONGODB_URI_PROD.",
    );
  }

  mongoDatabase ??= createMongoDatabase<DBCollectionsEnum>({
    uri,
    dbName: getDatabaseName(),
    onConnected: async ({ db }) => {
      await ensureIndexes(db);
    },
  });

  return mongoDatabase;
};

export const ensureDb = async (): Promise<MongoDatabase<DBCollectionsEnum>> => {
  const db = getMongoDatabase();
  if (!db.isConnected()) {
    await db.connect();
  }
  return db;
};

export const createDocument = async <T extends Document = Document>(
  data: OptionalUnlessRequiredId<T>,
  collectionName: DBCollectionsEnum,
): Promise<InferIdType<T>> => {
  const db = await ensureDb();
  return db.createDocument<T>(collectionName, data);
};

export const readDocument = async <T extends Document = Document>(
  docId: InferIdType<T> | string,
  collectionName: DBCollectionsEnum,
): Promise<WithId<T> | null> => {
  const db = await ensureDb();
  const id =
    typeof docId === "string" ? (new ObjectId(docId) as InferIdType<T>) : docId;
  return db.readDocument<T>(collectionName, id);
};

export const readDocumentByField = async <T extends Document = Document>(
  field: string,
  value: string,
  collectionName: DBCollectionsEnum,
): Promise<WithId<T> | null> => {
  const db = await ensureDb();
  return db.readDocumentByQuery<T>(collectionName, {
    [field]: value,
  } as Filter<T>);
};

export const readDocumentByQuery = async <T extends Document = Document>(
  query: Filter<T>,
  collectionName: DBCollectionsEnum,
): Promise<WithId<T> | null> => {
  const db = await ensureDb();
  return db.readDocumentByQuery<T>(collectionName, query, {
    sort: { createdAt: -1 },
  });
};

export const getDocumentsByQuery = async <T extends Document = Document>(
  query: Filter<T>,
  collectionName: DBCollectionsEnum,
): Promise<WithId<T>[]> => {
  const db = await ensureDb();
  return db.getDocumentsByQuery<T>(collectionName, query);
};

export const updateDocument = async <T extends Document = Document>(
  docId: string,
  fieldsToUpdate: Partial<T>,
  collectionName: DBCollectionsEnum,
): Promise<WithId<T> | null> => {
  const db = await ensureDb();
  return db.updateDocument<T>(
    collectionName,
    new ObjectId(docId) as InferIdType<T>,
    fieldsToUpdate,
  );
};

export const deleteDocument = async <T extends Document = Document>(
  docId: string,
  collectionName: DBCollectionsEnum,
): Promise<boolean> => {
  const db = await ensureDb();
  return db.deleteDocument<T>(
    collectionName,
    new ObjectId(docId) as InferIdType<T>,
  );
};

export const countDocuments = async <T extends Document = Document>(
  query: Filter<T>,
  collectionName: DBCollectionsEnum,
): Promise<number> => {
  const db = await ensureDb();
  return db.getCollection<T>(collectionName).countDocuments(query);
};

export const getPaginatedDocuments = async <T extends Document = Document>(
  query: Filter<T>,
  collectionName: DBCollectionsEnum,
  pagination: { pageNumber: number; pageSize: number },
  options?: { sort?: Record<string, 1 | -1> },
) => {
  const db = await ensureDb();
  return db.getPaginatedDocuments<T>(collectionName, query, pagination, {
    sort: options?.sort ?? { createdAt: -1 },
  });
};

export const saveUserDataToDb = async (
  user: User,
): Promise<ObjectId | undefined> => {
  const id = (await createDocument(
    user as OptionalUnlessRequiredId<Document>,
    DBCollectionsEnum.users,
  )) as ObjectId;
  return id;
};

export const updateUserInDb = async (
  userId: string,
  updatedUserData: Partial<User>,
): Promise<WithId<Document> | null> =>
  updateDocument(userId, updatedUserData, DBCollectionsEnum.users);

export const getUserById = async (id: string): Promise<User | null> =>
  (await readDocument<User>(id, DBCollectionsEnum.users)) as User | null;

export const getUserByUserId = async (userId: string): Promise<User | null> =>
  (await readDocumentByField<User>(
    "userId",
    userId,
    DBCollectionsEnum.users,
  )) as User | null;

export const getUserByEmail = async (email: string): Promise<User | null> =>
  (await readDocumentByField<User>(
    "email",
    email,
    DBCollectionsEnum.users,
  )) as User | null;
