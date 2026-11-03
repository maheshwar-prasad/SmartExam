
import java.security.SecureRandom;
import java.util.Base64;

public class JwtSecretGenerator {

    public static String generateSecret() {

        byte[] secret = new byte[32]; // 256-bit secret

        SecureRandom secureRandom = new SecureRandom();
        secureRandom.nextBytes(secret);

        return Base64.getEncoder().encodeToString(secret);
    }

    public static void main(String[] args) {
        String jwtSecret = generateSecret();

        System.out.println("Generated JWT Secret:");
        System.out.println(jwtSecret);
    }
}
