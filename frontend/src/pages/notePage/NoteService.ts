import type {NoteCardInterface} from "./noteModels/NoteCardInterface.ts";
import type {NewNote} from "./noteModels/NewNote.ts";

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

export async function createNewNoteCard(NewNote: NewNote):(Promise<void>){
    let response;
    const front = NewNote.Front
    const back = NewNote.Back
    try {
        response = await fetch("http://localhost:8080/api/notecards/newCard", {
            method: "post",
            headers :{
                "Content-Type": "application/json"
            },
            body: JSON.stringify({front, back}),
            credentials: "include"
        })
    }catch(e){
        console.error(e)
        throw (e)
    }

    console.log(response)

}