package com.caretake.portal.controller;

import com.caretake.portal.dto.FamilyMemberRequest;
import com.caretake.portal.entity.FamilyMember;
import com.caretake.portal.service.FamilyMemberService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/family")
public class FamilyMemberController {

    private final FamilyMemberService service;

    public FamilyMemberController(FamilyMemberService service) {
        this.service = service;
    }

    @GetMapping
    public List<FamilyMember> listAllPrioritized() {
        return service.getAllPrioritized();
    }

    @PostMapping
    public ResponseEntity<FamilyMember> create(@Valid @RequestBody FamilyMemberRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(req));
    }

    @PatchMapping("/{id}/pin")
    public FamilyMember togglePin(@PathVariable Long id) {
        return service.togglePin(id);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
