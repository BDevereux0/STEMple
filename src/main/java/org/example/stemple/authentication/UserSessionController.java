package org.example.stemple.authentication;


//This controller is used to maintain authentication for users so they don't have to resubmit un/pw
//on browser refresh or going to a different page. So the user should:
//Authenticate on the login page, Spring saves the cookie and sends it to the FE. The FE will use this cookie
//when a user refreshes or goes to a different page.

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Arrays;
import java.util.Collections;

@RestController
public class UserSessionController {
    Logger logger = LoggerFactory.getLogger(UserSessionController.class);

    /*
    This one didn't work because it returned a 200 no matter what, so on the front end no matter what credentials
    are entered the 200 causes an undesirable navigation to the dashboard.
    @GetMapping("/api/me")
    public UserSessionAuthenticationDTO isUserAuthenticated(Authentication authentication){
        logger.warn("Trying to make a cookie appear!");

        if (authentication == null){
            return new UserSessionAuthenticationDTO("", Collections.emptyList());
        }

        return new UserSessionAuthenticationDTO(authentication.getName(),
                authentication.getAuthorities()
                        .stream()
                        .map(GrantedAuthority::getAuthority)
                        .toList());
    }
    */

    @GetMapping("/api/me")
    public ResponseEntity<UserSessionAuthenticationDTO> isUserAuthenticated(Authentication authentication){
        if (authentication==null ||
            !authentication.isAuthenticated() ||
            authentication instanceof AnonymousAuthenticationToken){
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        UserSessionAuthenticationDTO userSession = new UserSessionAuthenticationDTO(
                authentication.getName(),
                authentication.getAuthorities()
                        .stream()
                        .map(GrantedAuthority::getAuthority)
                        .toList()
        );

        return ResponseEntity.ok(userSession);
    }

}
