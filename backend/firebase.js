import { readFileSync } from "fs";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const adminPkg = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");

const serviceAccount = JSON.parse(
  readFileSync(new URL("./firebase-credentials.json", import.meta.url))
);

adminPkg.initializeApp({
  credential: adminPkg.cert(serviceAccount),
});

export const db = getFirestore();