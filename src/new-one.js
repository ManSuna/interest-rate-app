import nock from "nock";
import configureMockStore from "redux-mock-store";
import thunk from "redux-thunk";
import * as actions from "../../main/featureLoader/action_creators";
import {Create} from "../../main/state_factory";
import {startWebApiContext, stopWebApiContext, WEB_API_DOMAIN, waitFor} from "../test_utils_Fixtures";
import {resetStore} from "../../main/common/profile";

const middlewares = [thunk];
const mockStore = configureMockStore(middlewares);
const screen = 'enquiries';
const rowId = 0;
const valueUrl = '/vlapi/ips/v1.0/enquiry/transactionMessages';
const nonValueUrl = '/vlapi/ips/v1.0/enquiry/paymentAdminMessages';
const VALUE_FEATURE_ID = 141;
const NON_VALUE_FEATURE_ID = 140;

describe('Feature Loader Actions', () => {
    afterEach(() => {
        stopWebApiContext();
        nock.cleanAll();
        resetStore();
    });

    it('getLegDetails - gets legs for value transaction', () => {
        // Given
        const initialRows = [{dwTransactionId: "123", transactionId: "TXN001"}];
        const response = [];
        const initialState = Create.state();

        initialState.featureLoader.screens[screen] = {
            ...initialState.featureLoader.screens[screen],
            selectedFeature: {
                id: VALUE_FEATURE_ID,
                category: 'Transaction',
                currencyFields: []
            }
        };
        startWebApiContext();
        const headers = {
            'content-type': ['application/json']
        };

        const scope = nock(WEB_API_DOMAIN).get('/ips-console/vlapi/ips/v1.0/enquiry/transactionMessages')
            .query({dwTransactionId: '123'})
            .reply(200, response, headers);

        const store = mockStore(initialState);

        // When
        const promise = store.dispatch(actions.getLegDetails(screen, initialRows, valueUrl, rowId));

        // Then
        const expectedActions = [
            actions.setTransactionMessages(screen, rowId, {
                headers: {},
                payload: response,
                status: 200
            }, 'TXN001')
        ];
        return promise.then(
            () => {
                expect(store.getActions()).toEqual(expectedActions);
                return expect(waitFor(() => scope.isDone())).resolves.toBe(true);
            }
        );
    });

    it('getLegDetails - gets legs for non-value transaction', () => {
        // Given
        const initialRows = [{paymentAdminTxnId: "456", transactionId: "TXN002"}];
        const response = [];
        const initialState = Create.state();

        initialState.featureLoader.screens[screen] = {
            ...initialState.featureLoader.screens[screen],
            selectedFeature: {
                id: NON_VALUE_FEATURE_ID,
                category: 'Transaction',
                currencyFields: []
            }
        };
        startWebApiContext();
        const headers = {
            'content-type': ['application/json']
        };

        const scope = nock(WEB_API_DOMAIN).get('/ips-console/vlapi/ips/v1.0/enquiry/paymentAdminMessages')
            .query({paymentAdminTxnId: '456'})
            .reply(200, response, headers);

        const store = mockStore(initialState);

        // When
        const promise = store.dispatch(actions.getLegDetails(screen, initialRows, nonValueUrl, rowId));

        // Then
        const expectedActions = [
            actions.setTransactionMessages(screen, rowId, {
                headers: {},
                payload: response,
                status: 200
            }, 'TXN002')
        ];
        return promise.then(
            () => {
                expect(store.getActions()).toEqual(expectedActions);
                return expect(waitFor(() => scope.isDone())).resolves.toBe(true);
            }
        );
    });

    it('getLegDetails - uses paymentAdminTxnId when both IDs are present', () => {
        // Given
        const initialRows = [{paymentAdminTxnId: "456", dwTransactionId: "123", transactionId: "TXN003"}];
        const response = [];
        const initialState = Create.state();

        initialState.featureLoader.screens[screen] = {
            ...initialState.featureLoader.screens[screen],
            selectedFeature: {
                id: NON_VALUE_FEATURE_ID,
                category: 'Transaction',
                currencyFields: []
            }
        };
        startWebApiContext();
        const headers = {
            'content-type': ['application/json']
        };

        const scope = nock(WEB_API_DOMAIN).get('/ips-console/vlapi/ips/v1.0/enquiry/paymentAdminMessages')
            .query({paymentAdminTxnId: '456'})
            .reply(200, response, headers);

        const store = mockStore(initialState);

        // When
        const promise = store.dispatch(actions.getLegDetails(screen, initialRows, nonValueUrl, rowId));

        // Then
        const expectedActions = [
            actions.setTransactionMessages(screen, rowId, {
                headers: {},
                payload: response,
                status: 200
            }, 'TXN003')
        ];
        return promise.then(
            () => {
                expect(store.getActions()).toEqual(expectedActions);
                return expect(waitFor(() => scope.isDone())).resolves.toBe(true);
            }
        );
    });

    it('getLegDetails - uses dwTransactionId when paymentAdminTxnId is null', () => {
        // Given
        const initialRows = [{paymentAdminTxnId: null, dwTransactionId: "123", transactionId: "TXN004"}];
        const response = [];
        const initialState = Create.state();

        initialState.featureLoader.screens[screen] = {
            ...initialState.featureLoader.screens[screen],
            selectedFeature: {
                id: VALUE_FEATURE_ID,
                category: 'Transaction',
                currencyFields: []
            }
        };
        startWebApiContext();
        const headers = {
            'content-type': ['application/json']
        };

        const scope = nock(WEB_API_DOMAIN).get('/ips-console/vlapi/ips/v1.0/enquiry/transactionMessages')
            .query({dwTransactionId: '123'})
            .reply(200, response, headers);

        const store = mockStore(initialState);

        // When
        const promise = store.dispatch(actions.getLegDetails(screen, initialRows, valueUrl, rowId));

        // Then
        const expectedActions = [
            actions.setTransactionMessages(screen, rowId, {
                headers: {},
                payload: response,
                status: 200
            }, 'TXN004')
        ];
        return promise.then(
            () => {
                expect(store.getActions()).toEqual(expectedActions);
                return expect(waitFor(() => scope.isDone())).resolves.toBe(true);
            }
        );
    });

    it('getLegDetails - uses dwTransactionId when paymentAdminTxnId is undefined', () => {
        // Given
        const initialRows = [{paymentAdminTxnId: undefined, dwTransactionId: "123", transactionId: "TXN005"}];
        const response = [];
        const initialState = Create.state();

        initialState.featureLoader.screens[screen] = {
            ...initialState.featureLoader.screens[screen],
            selectedFeature: {
                id: VALUE_FEATURE_ID,
                category: 'Transaction',
                currencyFields: []
            }
        };
        startWebApiContext();
        const headers = {
            'content-type': ['application/json']
        };

        const scope = nock(WEB_API_DOMAIN).get('/ips-console/vlapi/ips/v1.0/enquiry/transactionMessages')
            .query({dwTransactionId: '123'})
            .reply(200, response, headers);

        const store = mockStore(initialState);

        // When
        const promise = store.dispatch(actions.getLegDetails(screen, initialRows, valueUrl, rowId));

        // Then
        const expectedActions = [
            actions.setTransactionMessages(screen, rowId, {
                headers: {},
                payload: response,
                status: 200
            }, 'TXN005')
        ];
        return promise.then(
            () => {
                expect(store.getActions()).toEqual(expectedActions);
                return expect(waitFor(() => scope.isDone())).resolves.toBe(true);
            }
        );
    });

    it('getLegDetails - uses zero when dwTransactionId is null', () => {
        // Given
        const initialRows = [{dwTransactionId: null, transactionId: "TXN006"}];
        const response = [];
        const initialState = Create.state();

        initialState.featureLoader.screens[screen] = {
            ...initialState.featureLoader.screens[screen],
            selectedFeature: {
                id: VALUE_FEATURE_ID,
                category: 'Transaction',
                currencyFields: []
            }
        };
        startWebApiContext();
        const headers = {
            'content-type': ['application/json']
        };

        const scope = nock(WEB_API_DOMAIN).get('/ips-console/vlapi/ips/v1.0/enquiry/transactionMessages')
            .query({dwTransactionId: '0'})
            .reply(200, response, headers);

        const store = mockStore(initialState);

        // When
        const promise = store.dispatch(actions.getLegDetails(screen, initialRows, valueUrl, rowId));

        // Then
        const expectedActions = [
            actions.setTransactionMessages(screen, rowId, {
                headers: {},
                payload: response,
                status: 200
            }, 'TXN006')
        ];
        return promise.then(
            () => {
                expect(store.getActions()).toEqual(expectedActions);
                return expect(waitFor(() => scope.isDone())).resolves.toBe(true);
            }
        );
    });

    it('getLegDetails - uses zero when both internal IDs are missing', () => {
        // Given
        const initialRows = [{transactionId: "TXN007"}];
        const response = [];
        const initialState = Create.state();

        initialState.featureLoader.screens[screen] = {
            ...initialState.featureLoader.screens[screen],
            selectedFeature: {
                id: VALUE_FEATURE_ID,
                category: 'Transaction',
                currencyFields: []
            }
        };
        startWebApiContext();
        const headers = {
            'content-type': ['application/json']
        };

        const scope = nock(WEB_API_DOMAIN).get('/ips-console/vlapi/ips/v1.0/enquiry/transactionMessages')
            .query({dwTransactionId: '0'})
            .reply(200, response, headers);

        const store = mockStore(initialState);

        // When
        const promise = store.dispatch(actions.getLegDetails(screen, initialRows, valueUrl, rowId));

        // Then
        const expectedActions = [
            actions.setTransactionMessages(screen, rowId, {
                headers: {},
                payload: response,
                status: 200
            }, 'TXN007')
        ];
        return promise.then(
            () => {
                expect(store.getActions()).toEqual(expectedActions);
                return expect(waitFor(() => scope.isDone())).resolves.toBe(true);
            }
        );
    });

    it('getLegDetails - handles empty transaction messages response', () => {
        // Given
        const initialRows = [{paymentAdminTxnId: "456", transactionId: "TXN008"}];
        const response = [];
        const initialState = Create.state();

        initialState.featureLoader.screens[screen] = {
            ...initialState.featureLoader.screens[screen],
            selectedFeature: {
                id: NON_VALUE_FEATURE_ID,
                category: 'Transaction',
                currencyFields: []
            }
        };
        startWebApiContext();
        const headers = {
            'content-type': ['application/json']
        };

        const scope = nock(WEB_API_DOMAIN).get('/ips-console/vlapi/ips/v1.0/enquiry/paymentAdminMessages')
            .query({paymentAdminTxnId: '456'})
            .reply(200, response, headers);

        const store = mockStore(initialState);

        // When
        const promise = store.dispatch(actions.getLegDetails(screen, initialRows, nonValueUrl, rowId));

        // Then
        const expectedActions = [
            actions.setTransactionMessages(screen, rowId, {
                headers: {},
                payload: response,
                status: 200
            }, 'TXN008')
        ];
        return promise.then(
            () => {
                expect(store.getActions()).toEqual(expectedActions);
                return expect(waitFor(() => scope.isDone())).resolves.toBe(true);
            }
        );
    });

    it('getLegDetails - gets and dispatches non-value transaction messages', () => {
        // Given
        const initialRows = [{paymentAdminTxnId: "456", transactionId: "TXN009"}];
        const response = [
            {messageId: "MSG001", messageType: "pain.013.001.07"},
            {messageId: "MSG002", messageType: "pacs.002.001.10"}
        ];
        const initialState = Create.state();

        initialState.featureLoader.screens[screen] = {
            ...initialState.featureLoader.screens[screen],
            selectedFeature: {
                id: NON_VALUE_FEATURE_ID,
                category: 'Transaction',
                currencyFields: []
            }
        };
        startWebApiContext();
        const headers = {
            'content-type': ['application/json']
        };

        const scope = nock(WEB_API_DOMAIN).get('/ips-console/vlapi/ips/v1.0/enquiry/paymentAdminMessages')
            .query({paymentAdminTxnId: '456'})
            .reply(200, response, headers);

        const store = mockStore(initialState);

        // When
        const promise = store.dispatch(actions.getLegDetails(screen, initialRows, nonValueUrl, rowId));

        // Then
        const expectedActions = [
            actions.setTransactionMessages(screen, rowId, {
                headers: {},
                payload: response,
                status: 200
            }, 'TXN009')
        ];
        return promise.then(
            () => {
                expect(store.getActions()).toEqual(expectedActions);
                return expect(waitFor(() => scope.isDone())).resolves.toBe(true);
            }
        );
    });

    it('getLegDetails - handles bad request response', () => {
        // Given
        const initialRows = [{paymentAdminTxnId: "456", transactionId: "TXN010"}];
        const initialState = Create.state();

        initialState.featureLoader.screens[screen] = {
            ...initialState.featureLoader.screens[screen],
            selectedFeature: {
                id: NON_VALUE_FEATURE_ID,
                category: 'Transaction',
                currencyFields: []
            }
        };
        startWebApiContext();
        const headers = {
            'content-type': ['application/json']
        };

        const scope = nock(WEB_API_DOMAIN).get('/ips-console/vlapi/ips/v1.0/enquiry/paymentAdminMessages')
            .query({paymentAdminTxnId: '456'})
            .reply(400, {message: 'Bad Request'}, headers);

        const store = mockStore(initialState);

        // When
        const promise = store.dispatch(actions.getLegDetails(screen, initialRows, nonValueUrl, rowId));

        // Then
        return promise.then(
            () => {
                throw new Error('Expected getLegDetails to reject');
            },
            error => {
                expect(error.response.status).toBe(400);
                const successAction = actions.setTransactionMessages(screen, rowId, [], 'TXN010');
                expect(store.getActions().filter(action => action.type === successAction.type)).toEqual([]);
                return expect(waitFor(() => scope.isDone())).resolves.toBe(true);
            }
        );
    });

    it('getLegDetails - handles internal server error', () => {
        // Given
        const initialRows = [{paymentAdminTxnId: "456", transactionId: "TXN010"}];
        const initialState = Create.state();

        initialState.featureLoader.screens[screen] = {
            ...initialState.featureLoader.screens[screen],
            selectedFeature: {
                id: NON_VALUE_FEATURE_ID,
                category: 'Transaction',
                currencyFields: []
            }
        };
        startWebApiContext();
        const headers = {
            'content-type': ['application/json']
        };

        const scope = nock(WEB_API_DOMAIN).get('/ips-console/vlapi/ips/v1.0/enquiry/paymentAdminMessages')
            .query({paymentAdminTxnId: '456'})
            .reply(500, {message: 'Internal Server Error'}, headers);

        const store = mockStore(initialState);

        // When
        const promise = store.dispatch(actions.getLegDetails(screen, initialRows, nonValueUrl, rowId));

        // Then
        return promise.then(
            () => {
                throw new Error('Expected getLegDetails to reject');
            },
            error => {
                expect(error.response.status).toBe(500);
                const successAction = actions.setTransactionMessages(screen, rowId, [], 'TXN010');
                expect(store.getActions().filter(action => action.type === successAction.type)).toEqual([]);
                return expect(waitFor(() => scope.isDone())).resolves.toBe(true);
            }
        );
    });

    it('getLegDetails - handles network connection failure', () => {
        // Given
        const initialRows = [{paymentAdminTxnId: "456", transactionId: "TXN010"}];
        const initialState = Create.state();

        initialState.featureLoader.screens[screen] = {
            ...initialState.featureLoader.screens[screen],
            selectedFeature: {
                id: NON_VALUE_FEATURE_ID,
                category: 'Transaction',
                currencyFields: []
            }
        };
        startWebApiContext();

        const scope = nock(WEB_API_DOMAIN).get('/ips-console/vlapi/ips/v1.0/enquiry/paymentAdminMessages')
            .query({paymentAdminTxnId: '456'})
            .replyWithError('Connection failed');

        const store = mockStore(initialState);

        // When
        const promise = store.dispatch(actions.getLegDetails(screen, initialRows, nonValueUrl, rowId));

        // Then
        return promise.then(
            () => {
                throw new Error('Expected getLegDetails to reject');
            },
            error => {
                expect(error.message).toContain('Connection failed');
                const successAction = actions.setTransactionMessages(screen, rowId, [], 'TXN010');
                expect(store.getActions().filter(action => action.type === successAction.type)).toEqual([]);
                return expect(waitFor(() => scope.isDone())).resolves.toBe(true);
            }
        );
    });
});
