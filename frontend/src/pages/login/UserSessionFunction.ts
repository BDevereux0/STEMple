


export async function sessionLogin(): Promise<Response>{
    let response;
    try{
        response = await fetch("http://localhost:8080/api/me", {
        method: "GET",
        credentials: "include",

    })
    }catch (e){
     console.error(e);
     throw e;
    }
    return response;
}