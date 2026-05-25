package ee.joeltek.match_me.auth;

public record LoginResponse(
        String token,
        String accessToken,
        String refreshToken,
        long expiresIn
) {
    public static LoginResponse withoutRefreshToken(String accessToken, long expiresIn) {
        return new LoginResponse(accessToken, accessToken, null, expiresIn);
    }

    public static LoginResponse withRefreshToken(String accessToken, String refreshToken, long expiresIn) {
        return new LoginResponse(accessToken, accessToken, refreshToken, expiresIn);
    }
}
