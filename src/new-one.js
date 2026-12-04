const middlewares = [thunk];
const mockStore = configureMockStore(middlewares);

describe('Feature Loader Actions', () => {
    afterEach(() => {
        stopWebApiContext();
        nock.cleanAll();
        resetStore();
    });

    beforeEach(() => {
        startWebApiContext();
    });

    describe('getLegDetails', () => {
        const screen = 'enquiries';
        const rowId = 0;
        const valueUrl = '/vlapi/ips/v1.0/enquiry/transactionMessages';
        const nonValueUrl = '/vlapi/ips/v1.0/enquiry/paymentAdminMessages';
        const VALUE_FEATURE_ID = 141;
        const NON_VALUE_FEATURE_ID = 140;

        // Existing helper functions and all 12 tests.
    });
});
