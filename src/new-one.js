import nock from 'nock';
import configureMockStore from 'redux-mock-store';
import thunk from 'redux-thunk';
import * as actions from '../../main/featureLoader/action_creators';
import {
    startWebApiContext,
    stopWebApiContext,
    WEB_API_DOMAIN,
    initProfileAndState
} from '../test_utils_Fixtures';
import {resetStore} from '../../main/common/profile';

const middlewares = [thunk];
const mockStore = configureMockStore(middlewares);


describe('Feature Loader Actions', () => {

    afterEach(() => {
        stopWebApiContext();
        nock.cleanAll();
        resetStore();
    });

    it('loads legs for non-value transactions', () => {
        // Given
        startWebApiContext();

        const screen = 'enquiries';

        const initialRows = [{
            paymentAdminTxnId: '456',
            transactionId: 'TXN001'
        }];

        const url =
            '/vlapi/ips/v1.0/enquiry/paymentAdminMessages';

        const headers = {
            'content-type': ['application/json']
        };

        const scope = nock(WEB_API_DOMAIN)
            .get(url)
            .query({paymentAdminTxnId: '456'})
            .reply(200, [], headers);

        const state = initProfileAndState(
            '', [''], '', {}, '', []
        );

        state.featureLoader.screens[screen] = {
            ...state.featureLoader.screens[screen],
            selectedFeature: {
                id: 140,
                currencyFields: []
            }
        };

        const store = mockStore(state);

        // When
        const promise = store.dispatch(
            actions.getLegDetails(
                screen, initialRows, url, 0
            )
        );

        // Then
        const expectedAction =
            actions.setTransactionMessages(
                screen,
                0,
                {
                    payload: [],
                    status: 200,
                    headers: {}
                },
                'TXN001'
            );

        return promise.then(() => {
            expect(scope.isDone()).toBe(true);
            expect(store.getActions())
                .toContainEqual(expectedAction);
        });
    });
});
