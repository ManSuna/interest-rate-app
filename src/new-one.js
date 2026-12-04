
import * as actions from '../../main/featureLoader/action_creators';
import * as xhr from '../../main/common/xhr';
import {Create} from '../../main/state_factory';

describe('Feature Loader Actions', () => {

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('loads legs for non-value transactions', () => {
        // Given
        const screen = 'enquiries';

        const initialRows = [{
            paymentAdminTxnId: '456',
            transactionId: 'TXN001'
        }];

        const url =
            '/vlapi/ips/v1.0/enquiry/paymentAdminMessages';

        const state = Create.state();

        state.featureLoader.screens[screen] = {
            selectedFeature: {
                id: 140,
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
                url + '?paymentAdminTxnId=456',
                false
            );
        });
    });
});
