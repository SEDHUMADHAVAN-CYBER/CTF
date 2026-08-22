#!/usr/bin/env python3
from Crypto.Cipher import AES, DES
import sys, base64, binascii

def xor_cipher(data, key):
    if isinstance(data, str): data = data.encode()
    if isinstance(key, str): key = key.encode()
    return bytes([data[i % len(data)] ^ key[i % len(key)] for i in range(len(data))])

def brute_force_xor(ciphertext, max_key=256):
    if isinstance(ciphertext, str): ciphertext = ciphertext.encode()
    for key in range(max_key):
        result = bytes([b ^ key for b in ciphertext])
        try:
            decoded = result.decode('utf-8', errors='ignore')
            if 'flag' in decoded.lower() or len(decoded) > 10:
                print(f"Key: {key:3d} | {decoded[:100]}")
        except: pass

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python3 ctf-crypto.py <command> [args]")
        print("  xor <data> <key>")
        print("  brute-xor <file>")
        sys.exit(1)
    
    if sys.argv[1] == "brute-xor" and len(sys.argv) >= 3:
        with open(sys.argv[2], 'rb') as f: data = f.read()
        brute_force_xor(data)
