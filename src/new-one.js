import nock from 'nock';
import configureMockStore from 'redux-mock-store';
import thunk from 'redux-thunk';
import * as actions from '../../main/featureLoader/action_creators';
import {Create} from '../../main/state_factory';
import {
    startWebApiContext,
    stopWebApiContext,
    WEB_API_DOMAIN
} from '../test_utils_Fixtures';
import {resetStore} from '../../main/common/profile';

describe('getLegDetails', () => {

    const screen = 'enquiries';
    const rowId = 0;

    const valueUrl =
        '/vlapi/ips/v1.0/enquiry/transactionMessages';

    const nonValueUrl =
        '/vlapi/ips/v1.0/enquiry/paymentAdminMessages';

    const VALUE_FEATURE_ID = 141;
    const NON_VALUE_FEATURE_ID = 140;

    const mockStore = configureMockStore([thunk]);

    beforeEach(() => {
        startWebApiContext();
    });

    afterEach(() => {
        stopWebApiContext();
        nock.cleanAll();
        resetStore();
    });

    function createStore(featureId) {

        const state = Create.state();

        state.featureLoader.screens[screen] = {
            ...state.featureLoader.screens[screen],
            selectedFeature: {
                id: featureId,
                category: 'Transaction',
                currencyFields: []
            }
        };

        return mockStore(state);
    }

    function mockRequest(url, query, status = 200, response = []) {

        return nock(WEB_API_DOMAIN)
            .get('/ips-console' + url)
            .query(query)
            .reply(status, response, {
                'Content-Type': 'application/json'
            });
    }

    async function verifyRequest(
        initialRows,
        url,
        query,
        featureId
    ) {

        const store = createStore(featureId);

        const scope = mockRequest(url, query);

        await store.dispatch(
            actions.getLegDetails(
                screen,
                initialRows,
                url,
                rowId
            )
        );

        expect(scope.isDone()).toBe(true);
    }

    it('should retrieve legs for a value transaction', async () => {

        await verifyRequest(
            [{
                dwTransactionId: '123',
                transactionId: 'TXN001'
            }],
            valueUrl,
            {dwTransactionId: '123'},
            VALUE_FEATURE_ID
        );
    });

    it('should retrieve legs for a non-value transaction', async () => {

        await verifyRequest(
            [{
                paymentAdminTxnId: '456',
                transactionId: 'TXN002'
            }],
            nonValueUrl,
            {paymentAdminTxnId: '456'},
            NON_VALUE_FEATURE_ID
        );
    });

    it('should use paymentAdminTxnId when both IDs are present', async () => {

        await verifyRequest(
            [{
                paymentAdminTxnId: '456',
                dwTransactionId: '123',
                transactionId: 'TXN003'
            }],
            nonValueUrl,
            {paymentAdminTxnId: '456'},
            NON_VALUE_FEATURE_ID
        );
    });

    it('should use dwTransactionId when paymentAdminTxnId is null', async () => {

        await verifyRequest(
            [{
                paymentAdminTxnId: null,
                dwTransactionId: '123',
                transactionId: 'TXN004'
            }],
            valueUrl,
            {dwTransactionId: '123'},
            VALUE_FEATURE_ID
        );
    });

    it('should use dwTransactionId when paymentAdminTxnId is undefined', async () => {

        await verifyRequest(
            [{
                paymentAdminTxnId: undefined,
                dwTransactionId: '123',
                transactionId: 'TXN005'
            }],
            valueUrl,
            {dwTransactionId: '123'},
            VALUE_FEATURE_ID
        );
    });

    async function verifyMissingId(initialRows) {

        const store = createStore(VALUE_FEATURE_ID);

        let actualQuery;

        const scope = nock(WEB_API_DOMAIN)
            .get('/ips-console' + valueUrl)
            .query(query => {
                actualQuery = query;
                return true;
            })
            .reply(200, [], {
                'Content-Type': 'application/json'
            });

        await store.dispatch(
            actions.getLegDetails(
                screen,
                initialRows,
                valueUrl,
                rowId
            )
        );

        expect(scope.isDone()).toBe(true);

        console.log('Missing ID query:', actualQuery);

        expect(actualQuery).toEqual({
            dwTransactionId: '0'
        });
    }

    it('should use zero when dwTransactionId is null', async () => {

        await verifyMissingId([{
            dwTransactionId: null,
            transactionId: 'TXN006'
        }]);
    });

    it('should use zero when both internal IDs are missing', async () => {

        await verifyMissingId([{
            transactionId: 'TXN007'
        }]);
    });

    it('should handle an empty transaction messages response', async () => {

        const store = createStore(NON_VALUE_FEATURE_ID);

        const initialRows = [{
            paymentAdminTxnId: '456',
            transactionId: 'TXN008'
        }];

        const scope = mockRequest(
            nonValueUrl,
            {paymentAdminTxnId: '456'},
            200,
            []
        );

        await store.dispatch(
            actions.getLegDetails(
                screen,
                initialRows,
                nonValueUrl,
                rowId
            )
        );

        expect(scope.isDone()).toBe(true);

        expect(store.getActions()).toContainEqual(
            actions.setTransactionMessages(
                screen,
                rowId,
                {
                    headers: {},
                    payload: [],
                    status: 200
                },
                'TXN008'
            )
        );
    });

    it('should retrieve and dispatch non-value transaction messages', async () => {

        const store = createStore(NON_VALUE_FEATURE_ID);

        const initialRows = [{
            paymentAdminTxnId: '456',
            transactionId: 'TXN009'
        }];

        const response = [{
            messageId: 'MSG001',
            messageType: 'pain.013.001.07'
        }, {
            messageId: 'MSG002',
            messageType: 'pacs.002.001.10'
        }];

        const scope = mockRequest(
            nonValueUrl,
            {paymentAdminTxnId: '456'},
            200,
            response
        );

        await store.dispatch(
            actions.getLegDetails(
                screen,
                initialRows,
                nonValueUrl,
                rowId
            )
        );

        expect(scope.isDone()).toBe(true);

        expect(store.getActions()).toContainEqual(
            actions.setTransactionMessages(
                screen,
                rowId,
                {
                    headers: {},
                    payload: response,
                    status: 200
                },
                'TXN009'
            )
        );
    });

    async function verifyError(createInterceptor) {

        const store = createStore(NON_VALUE_FEATURE_ID);

        const initialRows = [{
            paymentAdminTxnId: '456',
            transactionId: 'TXN010'
        }];

        const scope = createInterceptor();

        try {
            await store.dispatch(
                actions.getLegDetails(
                    screen,
                    initialRows,
                    nonValueUrl,
                    rowId
                )
            );
        } catch (error) {
            // The action creator may propagate the error.
        }

        expect(scope.isDone()).toBe(true);

        const successAction = actions.setTransactionMessages(
            screen,
            rowId,
            [],
            'TXN010'
        );

        expect(
            store.getActions().filter(
                action => action.type === successAction.type
            )
        ).toEqual([]);
    }

    it('should handle a bad request response', async () => {

        await verifyError(() =>
            mockRequest(
                nonValueUrl,
                {paymentAdminTxnId: '456'},
                400,
                {message: 'Bad Request'}
            )
        );
    });

    it('should handle an internal server error', async () => {

        await verifyError(() =>
            mockRequest(
                nonValueUrl,
                {paymentAdminTxnId: '456'},
                500,
                {message: 'Internal Server Error'}
            )
        );
    });

    it('should handle a network connection failure', async () => {

        await verifyError(() =>
            nock(WEB_API_DOMAIN)
                .get('/ips-console' + nonValueUrl)
                .query({paymentAdminTxnId: '456'})
                .replyWithError('Connection failed')
        );
    });
});
