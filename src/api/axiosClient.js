public Optional<SequenceGap> findSequenceGap(String source, Timestamp createdAfter) {

    List<SequenceGap> list = jdbcTemplate.query(
            GAP_CHECK_SQL,
            (rs, rowNum) -> new SequenceGap(
                    rs.getInt("SEQUENCE_NUMBER"),
                    rs.getInt("PREVIOUS_SEQUENCE_NUMBER")
            ),
            source,
            createdAfter
    );

    return list.stream().findFirst();
}


public class SequenceGap {
    private final int current;
    private final int previous;

    public SequenceGap(int current, int previous) {
        this.current = current;
        this.previous = previous;
    }

    // getters
}
