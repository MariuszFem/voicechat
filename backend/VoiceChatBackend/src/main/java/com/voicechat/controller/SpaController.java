package com.voicechat.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/** Trasy Reacta: po odświeżeniu strony serwer ma oddać index.html. */
@Controller
public class SpaController {

    @GetMapping("/auth")
    public String forwardToApp() {
        return "forward:/index.html";
    }
}
