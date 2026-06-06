//Changed this from a JSON POST to a form POST because spring Security expects that.
//Turns out, fetch isn't just API its for http requests (like APIs dumb dumb)


export async function login(username: string, password: string): Promise<Response> {
    //This is the request I'm sending to the URL, notice the construction.
    //The response is saved and returned down below.
    /* const response = await fetch("http://localhost:8080/login", {
        method: "POST",
        headers: {
            "Content-type": "application/json"
        },
        body: JSON.stringify({
            "username": username,
            "password": password
        })
    });

    if (!response.ok) {
        throw new Error(`Response status: ${response.status}`)
    }
    //actual payload response from the server.
    const result = await response.json();
    console.log(result);

    return response;
*/
    console.log("From fetch: " + username);
    console.log("From fetch: " + password);
    const body = new URLSearchParams({
        username: username,
        password: password
        }
    )
    let response;
    //try is for the response variable. If there is a runtime or network error, the response variable
    //will not populate with a response code (401, 200, etc..)
    try {

            response = await fetch("http://localhost:8080/login", {
            method: "POST",
            credentials: "include",
            //header is describing the format of the body
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body
        });
    }catch (e){
        console.error(e)
        /*
        If the request fails, fetch throws and execution enter this catch block.
        I throw the rrror so the caller (react component) can handle it
        Because this function is async, throwing here results in a rejected Promise
         */
        throw e
    }

    return response;
}