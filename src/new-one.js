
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

const mockStore = configureMockStore([thunk]);

const valueUrl = '/vlapi/ips/v1.0/enquiry/transactionMessages';
const nonValueUrl = '/vlapi/ips/v1.0/enquiry/paymentAdminMessages';

describe('getLegDetails', () => {

    beforeEach(() => {
        startWebApiContext();
    });

    afterEach(() => {
        stopWebApiContext();
        nock.cleanAll();
        resetStore();
    });

    async function verifyRequest(initialRows, url, query, featureId) {
        const screen = 'enquiries';
        const state = Create.state();

        state.featureLoader.screens[screen] = {
            ...state.featureLoader.screens[screen],
            selectedFeature: {
                id: featureId,
                category: 'Transaction',
                currencyFields: []
            }
        };

        const store = mockStore(state);

        const scope = nock(WEB_API_DOMAIN)
            .get(url)
            .query(query)
            .reply(200, [], {
                'Content-Type': 'application/json'
            });

        await store.dispatch(actions.getLegDetails(
            screen, initialRows, url, 0
        ));

        expect(scope.isDone()).toBe(true);
    }

    it('uses dwTransactionId for value transactions', async () => {
        await verifyRequest(
            [{
                dwTransactionId: '123',
                transactionId: 'TXN001'
            }],
            valueUrl,
            {dwTransactionId: '123'},
            141
        );
    });

    it('uses paymentAdminTxnId for non-value transactions', async () => {
        await verifyRequest(
            [{
                paymentAdminTxnId: '456',
                transactionId: 'TXN002'
            }],
            nonValueUrl,
            {paymentAdminTxnId: '456'},
            140
        );
    });

    it('defaults to zero when the internal ID is missing', async () => {
        await verifyRequest(
            [{
                transactionId: 'TXN003'
            }],
            valueUrl,
            {dwTransactionId: '0'},
            141
        );
    });

    it('falls back to dwTransactionId when paymentAdminTxnId is null', async () => {
        await verifyRequest(
            [{
                paymentAdminTxnId: null,
                dwTransactionId: '123',
                transactionId: 'TXN004'
            }],
            valueUrl,
            {dwTransactionId: '123'},
            141
        );
    });
});
