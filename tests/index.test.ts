import { test, expect } from "vitest";
import Base62Str from "../src/index";

const base62 = Base62Str.createInstance();


test('Test 1: should encode the string to base62', () => {
    expect(base62.encodeStr("Hello World!")).toBe("T8dgcjRGkZ3aysdN");
})

test('Test 2: should encode the string to base62', () => {
    expect(base62.decodeStr("T8dgcjRGkZ3aysdN")).toBe("Hello World!");
})

test('round-trips non-ASCII and multibyte UTF-8 strings', () => {
    const samples = [
        "100€",
        "Привет",
        "日本",
        "café",
        "Hello 🚀😀 𝄞",
        "",
        "\uFEFFhello",
        "a\uFEFFb",
        "\0",
        "\0\0a",
    ];

    for (const input of samples) {
        const encoded = base62.encodeStr(input);
        expect(encoded).toMatch(/^[0-9A-Za-z]*$/);
        expect(base62.decodeStr(encoded)).toBe(input);
    }
});

test('round-trips UTF-8 strings with inverted character set', () => {
    const inverted = Base62Str.createInstanceWithInvertedCharacterSet();
    for (const input of ["100€", "Привет", "日本", "🚀", "\uFEFFhello"]) {
        const encoded = inverted.encodeStr(input);
        expect(encoded).toMatch(/^[0-9A-Za-z]*$/);
        expect(inverted.decodeStr(encoded)).toBe(input);
    }
});

test('getBytes and getString use UTF-8 encoding', () => {
    expect(Base62Str.getBytes("€")).toEqual([0xe2, 0x82, 0xac]);
    expect(Base62Str.getString([0xe2, 0x82, 0xac])).toBe("€");
    expect(Base62Str.getString(Base62Str.getBytes("\uFEFF€🚀"))).toBe("\uFEFF€🚀");
});

test('getString handles large byte arrays without call stack overflow', () => {
    const bytes = new Array<number>(100_000).fill(0x61);
    expect(Base62Str.getString(bytes)).toBe("a".repeat(100_000));
});