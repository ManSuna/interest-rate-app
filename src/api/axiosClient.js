public void sendFfsRetrievalRequests(List<Integer> list) {

    if (CollectionUtils.isEmpty(list)) return;

    Collections.sort(list); // IMPORTANT

    int start = list.get(0);
    int prev = start;

    for (int i = 1; i < list.size(); i++) {
        int current = list.get(i);

        if (current != prev + 1) {
            // GAP FOUND → send request for previous range
            sendRequest(start, prev);
            start = current;
        }

        prev = current;
    }

    // send last range
    sendRequest(start, prev);
}
