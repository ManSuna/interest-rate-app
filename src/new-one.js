it('loads legs for value transactions', () => {
    // Given
    const screen = 'enquiries';

    const initialRows = [{
        dwTransactionId: '123',
        transactionId: 'TXN002'
    }];

    const url =
        '/vlapi/ips/v1.0/enquiry/transactionMessages';

    const state = Create.state();

    state.featureLoader.screens[screen] = {
        selectedFeature: {
            id: 141,
            currencyFields: []
        }
    };

    const dispatch = jest.fn();
    const getState = () => state;

    const spy = jest.spyOn(xhr, 'get')
        .mockResolvedValue({
            ok: true,
            status: 200,
            json: () => Promise.resolve([])
        });

    // When
    const promise = actions.getLegDetails(
        screen, initialRows, url, 0
    )(dispatch, getState);

    // Then
    return promise.then(() => {
        expect(spy).toHaveBeenCalledWith(
            dispatch,
            state,
            url + '?dwTransactionId=123',
            false
        );
    });
});
