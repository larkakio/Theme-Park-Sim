import { Attribution } from "ox/erc8021";
import type { Hex } from "viem";

/** ERC-8021 suffix for Base Builder Codes. Uses env override hex if set, else ox from `NEXT_PUBLIC_BUILDER_CODE`. */
export function buildCheckInDataSuffix(): Hex | undefined {
  const rawOverride = process.env.NEXT_PUBLIC_BUILDER_CODE_SUFFIX;
  if (rawOverride?.startsWith("0x") && rawOverride.length > 2) {
    return rawOverride as Hex;
  }
  const code = process.env.NEXT_PUBLIC_BUILDER_CODE;
  if (!code?.trim()) return undefined;
  return Attribution.toDataSuffix({ codes: [code.trim()] });
}
