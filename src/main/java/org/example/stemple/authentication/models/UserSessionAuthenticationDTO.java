package org.example.stemple.authentication;

import java.util.List;

public record UserSessionAuthenticationDTO(String name, List<String> roles) {

}
