package com.example.EduManage.Pro.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;

@Controller
public class FrontendController {

    // Forward root path to index.html so Home page loads first
    @GetMapping("/")
    public String index() {
        return "forward:/index.html";
    }

    /**
     * SPA deep links: one URL segment, never {@code api}. A previous catch-all also matched
     * {@code /api/exams/{id}/paper} and produced 405 for failed multipart uploads.
     */
    @RequestMapping(value = "/{path:^(?!api$)[^/]+$}", method = RequestMethod.GET)
    public String forward() {
        return "forward:/index.html";
    }
}
