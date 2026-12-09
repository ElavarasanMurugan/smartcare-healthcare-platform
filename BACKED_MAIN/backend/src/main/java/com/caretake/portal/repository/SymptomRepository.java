package com.caretake.portal.repository;

import com.caretake.portal.entity.Symptom;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SymptomRepository extends JpaRepository<Symptom, Long> {
    List<Symptom> findByFamilyMemberIdOrderByRecordedAtDesc(Long familyMemberId);
}
