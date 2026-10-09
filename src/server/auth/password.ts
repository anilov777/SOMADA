import "server-only";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import type { DemoRole } from "@/features/demo-auth/types";
export function matchesFixedPassword(role: DemoRole, password: string): boolean {
    const expected = process.env[`DEMO_${role.replaceAll("-", "_").toUpperCase()}_PASSWORD`];
    if (!expected)
        return false;
    const actual = Buffer.from(password), stored = Buffer.from(expected);
    return actual.length === stored.length && timingSafeEqual(actual, stored);
}
export function hashPassword(password: string): string {
    const salt = randomBytes(16).toString("hex");
    return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
}
export function matchesPassword(password: string, encoded: string): boolean {
    const [salt, hash] = encoded.split(":");
    if (!salt || !hash)
        return false;
    const expected = Buffer.from(hash, "hex"), actual = scryptSync(password, salt, 64);
    return expected.length === actual.length && timingSafeEqual(expected, actual);
}
