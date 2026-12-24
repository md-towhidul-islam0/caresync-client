import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const client = new MongoClient(process.env.MONGODB_ULI ?? "mongodb://localhost:27017/healthhelp");
const db = client.db('HealthHelp');

export const auth = betterAuth({
    database: mongodbAdapter(db, {
        client,
    }),
    emailAndPassword: {
        enabled: true,
    },
    account: {
        accountLinking: {
            enabled: true,
            trustedProviders: ["google"],
            // Email verification is not configured yet, so local email/password
            // accounts start with emailVerified: false. Remove this once
            // verification emails are sent on sign-up.
            requireLocalEmailVerified: false,
        },
    },
    socialProviders: {
        ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
            ? {
                  google: {
                      clientId: process.env.GOOGLE_CLIENT_ID,
                      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
                  },
              }
            : {}),
    },
    user: {
        additionalFields: {
            role: { type: "string", required: true, defaultValue: "patient" },
            phone: { type: "string", required: false },
            isVerified: { type: "boolean", required: false, defaultValue: false },
            verificationStatus: { type: "string", required: false, defaultValue: "unverified" },
        },
    },
});