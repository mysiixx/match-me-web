package ee.joeltek.match_me.bio;

import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
public class BioService {

    public Archetype updateBioScores(UserBio bio, List<Integer> answers) {
        if (answers == null || answers.size() != 18) {
            throw new IllegalArgumentException("Must provide exactly 18 answers");
        }

        List<ArchetypeResult> results = new ArrayList<>();

        results.add(calculateResult(Archetype.VISIONARY, answers.subList(0, 3)));
        results.add(calculateResult(Archetype.EXECUTOR, answers.subList(3, 6)));
        results.add(calculateResult(Archetype.EXPLORER, answers.subList(6, 9)));
        results.add(calculateResult(Archetype.ARCHITECT, answers.subList(9, 12)));
        results.add(calculateResult(Archetype.HARMONIZER, answers.subList(12, 15)));
        results.add(calculateResult(Archetype.CHALLENGER, answers.subList(15, 18)));

        results.sort(
                Comparator.comparingInt(ArchetypeResult::score).reversed()
                        .thenComparingInt(ArchetypeResult::variance)
                        .thenComparingInt(r -> r.archetype().ordinal())
        );

        Archetype primary = results.getFirst().archetype();

        for (ArchetypeResult res : results) {
            switch (res.archetype()) {
                case VISIONARY -> bio.setArchetypeVisionaryScore(res.score());
                case CHALLENGER -> bio.setArchetypeChallengerScore(res.score());
                case ARCHITECT -> bio.setArchetypeArchitectScore(res.score());
                case HARMONIZER -> bio.setArchetypeHarmonizerScore(res.score());
                case EXPLORER -> bio.setArchetypeExplorerScore(res.score());
                case EXECUTOR -> bio.setArchetypeExecutorScore(res.score());
            }
        }

        return primary;
    }

    public double calculateMatchPercentage(UserBio userA, UserBio userB) {
        int distance = 0;

        distance += Math.abs(userA.getArchetypeVisionaryScore() - userB.getArchetypeVisionaryScore());
        distance += Math.abs(userA.getArchetypeChallengerScore() - userB.getArchetypeChallengerScore());
        distance += Math.abs(userA.getArchetypeArchitectScore() - userB.getArchetypeArchitectScore());
        distance += Math.abs(userA.getArchetypeHarmonizerScore() - userB.getArchetypeHarmonizerScore());
        distance += Math.abs(userA.getArchetypeExplorerScore() - userB.getArchetypeExplorerScore());
        distance += Math.abs(userA.getArchetypeExecutorScore() - userB.getArchetypeExecutorScore());

        double matchFraction = 1.0 - ((double) distance / 162.0);
        double rawPercentage = matchFraction * 100.0;

        return Math.round(rawPercentage * 10.0) / 10.0;
    }

    private ArchetypeResult calculateResult(Archetype archetype, List<Integer> answers) {
        int score = 0;
        int min = 10;
        int max = 1;

        for (int ans : answers) {
            score += ans;
            if (ans < min) min = ans;
            if (ans > max) max = ans;
        }

        int variance = max - min;
        return new ArchetypeResult(archetype, score, variance);
    }

    private record ArchetypeResult(Archetype archetype, int score, int variance) {}
}