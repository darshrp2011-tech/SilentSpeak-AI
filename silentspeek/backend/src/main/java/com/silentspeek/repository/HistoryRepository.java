package com.silentspeek.repository;

import com.silentspeek.model.PredictionHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HistoryRepository extends JpaRepository<PredictionHistory, Long> {
    List<PredictionHistory> findByUserIdOrderByTimestampDesc(Long userId);
    List<PredictionHistory> findAllByOrderByTimestampDesc();
    
    @Query("SELECT AVG(ph.confidence) FROM PredictionHistory ph")
    Double getAverageConfidence();
}
