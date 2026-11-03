
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class PasswordHashGenerator {

    public static void main(String[] args) {

        String rawPassword = "SuperAdmin@12345";

        BCryptPasswordEncoder encoder =
                new BCryptPasswordEncoder();

        String hashedPassword = encoder.encode(rawPassword);

        System.out.println("BCrypt Hash: " + hashedPassword);

        System.out.println(
                "Password matches: " +
                        encoder.matches(rawPassword, hashedPassword)
        );
    }
}
