import type {NoteCardInterface} from "./NoteCardInterface.ts";


export async function getNoteCard():(Promise<NoteCardInterface>){

    //.ts files shouldn't know about state. This should be in the .tsx file. Have the component call
    //a .ts file method to get the notecard, and store it as state in the component.
   // const [noteCard, setNoteCard]= useState<NoteCardInterface | null>(null)

    let response;
    try{
        response = await fetch("http://localhost:8080/api/notecards/1", {
            method: "get",
            credentials: "include",
        }

        )
    }catch (e) {
       console.error(e)

       throw (e)
    }

    const jsonBody = await response.json();
    return await jsonBody;
}