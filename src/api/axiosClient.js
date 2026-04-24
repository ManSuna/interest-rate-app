private List<Integer> findMissingOutputSequences(
        List<Integer> outputSequenceNumbersList,
        List<Integer> retrievalErrorSequences) {

    List<Integer> missingOutputSequenceNumbersList = new ArrayList<>();

    if (CollectionUtils.isEmpty(outputSequenceNumbersList)) {
        return missingOutputSequenceNumbersList;
    }

    Collections.sort(outputSequenceNumbersList);

    Set<Integer> outputSequenceSet = new HashSet<>(outputSequenceNumbersList);
    Set<Integer> retrievalErrorSet = CollectionUtils.isEmpty(retrievalErrorSequences)
            ? Collections.emptySet()
            : new HashSet<>(retrievalErrorSequences);

    int minSequence = outputSequenceNumbersList.get(0);
    int maxSequence = outputSequenceNumbersList.get(outputSequenceNumbersList.size() - 1);

    for (int seq = minSequence; seq <= maxSequence; seq++) {
        if (!outputSequenceSet.contains(seq)
                && !retrievalErrorSet.contains(seq)) {

            missingOutputSequenceNumbersList.add(seq);
        }
    }

    return missingOutputSequenceNumbersList;
}
