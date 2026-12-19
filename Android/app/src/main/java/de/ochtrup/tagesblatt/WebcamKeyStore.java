package de.ochtrup.tagesblatt;

import android.content.Context;
import android.content.SharedPreferences;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.Base64;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.KeyStore;
import java.util.Arrays;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

final class WebcamKeyStore {
    private static final String PROVIDER = "AndroidKeyStore";
    private static final String ENTRY = "credential";
    private static final String CIPHER = "AES/GCM/NoPadding";
    private final SharedPreferences preferences;
    private final String alias;

    WebcamKeyStore(Context context) {
        this(context, "windy-webcams", "windy-webcams-v1");
    }

    /** Eigener Speicher je Dienst: eigene Einstellungsdatei und eigener Geräteschlüssel. */
    WebcamKeyStore(Context context, String preferencesName, String keyAlias) {
        preferences = context.getSharedPreferences(preferencesName, Context.MODE_PRIVATE);
        alias = keyAlias;
    }

    boolean contains() {
        return preferences.contains(ENTRY);
    }

    void save(String value) throws GeneralSecurityException, IOException {
        Cipher cipher = Cipher.getInstance(CIPHER);
        cipher.init(Cipher.ENCRYPT_MODE, encryptionKey(alias, true));
        byte[] ciphertext = cipher.doFinal(value.getBytes(StandardCharsets.UTF_8));
        String record = Base64.encodeToString(cipher.getIV(), Base64.NO_WRAP) + "."
                + Base64.encodeToString(ciphertext, Base64.NO_WRAP);
        if (!preferences.edit().putString(ENTRY, record).commit()) {
            throw new IOException("Speichern fehlgeschlagen");
        }
    }

    String read() throws GeneralSecurityException, IOException {
        String record = preferences.getString(ENTRY, null);
        if (record == null) return null;
        int separator = record.indexOf('.');
        if (separator <= 0) throw new GeneralSecurityException("Ungültiges Speicherformat");
        byte[] iv = Base64.decode(record.substring(0, separator), Base64.NO_WRAP);
        byte[] ciphertext = Base64.decode(record.substring(separator + 1), Base64.NO_WRAP);
        Cipher cipher = Cipher.getInstance(CIPHER);
        cipher.init(Cipher.DECRYPT_MODE, encryptionKey(alias, false), new GCMParameterSpec(128, iv));
        byte[] plaintext = cipher.doFinal(ciphertext);
        try {
            return new String(plaintext, StandardCharsets.UTF_8);
        } finally {
            Arrays.fill(plaintext, (byte) 0);
        }
    }

    void clear() throws IOException {
        if (!preferences.edit().remove(ENTRY).commit()) throw new IOException("Entfernen fehlgeschlagen");
    }

    private static synchronized SecretKey encryptionKey(String alias, boolean create) throws GeneralSecurityException, IOException {
        KeyStore store = KeyStore.getInstance(PROVIDER);
        store.load(null);
        SecretKey existing = (SecretKey) store.getKey(alias, null);
        if (existing != null) return existing;
        if (!create) throw new GeneralSecurityException("Geräteschlüssel fehlt");
        KeyGenerator generator = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, PROVIDER);
        generator.init(new KeyGenParameterSpec.Builder(alias,
                KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                .setKeySize(256)
                .build());
        return generator.generateKey();
    }
}
