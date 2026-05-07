package com.example.EduManage.Pro.service;

import com.example.EduManage.Pro.dto.QAEntry;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class IntentDetector {

    public int calculateLevenshteinDistance(CharSequence lhs, CharSequence rhs) {
        int len0 = lhs.length() + 1;
        int len1 = rhs.length() + 1;
        int[] cost = new int[len0];
        int[] newcost = new int[len0];
        
        for (int i = 0; i < len0; i++) cost[i] = i;

        for (int j = 1; j < len1; j++) {
            newcost[0] = j;
            for (int i = 1; i < len0; i++) {
                int match = (lhs.charAt(i - 1) == rhs.charAt(j - 1)) ? 0 : 1;
                int costReplace = cost[i - 1] + match;
                int costInsert  = cost[i] + 1;
                int costDelete  = newcost[i - 1] + 1;
                newcost[i] = Math.min(Math.min(costInsert, costDelete), costReplace);
            }
            int[] swap = cost; cost = newcost; newcost = swap;
        }
        return cost[len0 - 1];
    }

    public QAEntry findBestMatch(String userInput, String userRole, List<QAEntry> dataset) {
        QAEntry bestMatch = null;
        int highestScore = -1;
        String normalizedInput = userInput.toLowerCase().replaceAll("[^a-z0-9 ]", "");
        String[] userWords = normalizedInput.split("\\s+");

        for (QAEntry entry : dataset) {
            String normalizedDatasetQ = entry.getQuestion().toLowerCase().replaceAll("[^a-z0-9 ]", "");
            
            // 1. Keyword Overlap Scoring
            int overlapScore = 0;
            for (String word : userWords) {
                if (word.length() > 3 && normalizedDatasetQ.contains(word)) {
                    overlapScore += 10;
                }
            }

            // 2. Levenshtein Distance Safety Check
            int distance = calculateLevenshteinDistance(normalizedInput, normalizedDatasetQ);
            int baseScore = 100 - distance + overlapScore;
            
            // 3. Simple Contains check for exact phrase matches
            if (normalizedInput.contains(normalizedDatasetQ) || normalizedDatasetQ.contains(normalizedInput)) {
                baseScore += 50; 
            }
            
            if (baseScore > highestScore && baseScore > 65) { // Match barrier
                highestScore = baseScore;
                bestMatch = entry;
            }
        }
        return bestMatch; 
    }
}
