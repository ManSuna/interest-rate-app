
return function (dispatch, getState) {

    console.log('Request URL:',
        url + '?' + idParameter + '=' + encodeURIComponent(id));

    return xhr.get(dispatch, getState(),
        url + '?' + idParameter + '=' + encodeURIComponent(id),
        false)
        .then(response => {

            console.log('Response status:', response.status);
            console.log('Response status text:', response.statusText);

            if (response.ok) {
                return response.json();
            } else {
                const error = new Error(response.statusText);
                error.response = response;
                throw error;
            }
