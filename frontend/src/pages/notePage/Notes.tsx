import "./noteStyles.css"
import * as NoteService from "./NoteService.ts";
import {useState} from "react";
import type {NoteCardInterface} from "./noteModels/NoteCardInterface.ts";
import * as React from "react";
"/NoteService.ts"

import type {NewNote} from "./noteModels/NewNote.ts";

export default function NotePage(){
    const [userNote, setUserNote] = useState<NoteCardInterface | null>(null)
    const [FrontSideNote, setFrontSideNote] = useState("");
    const [BackSideNote, setBackSideNote] = useState("");


    async function getNote(event: React.SubmitEvent<HTMLFormElement>){
        event.preventDefault()
        const noteFromBackend = await NoteService.getNoteCard();
        setUserNote(noteFromBackend)
    }

    // By default, submitting an HTML form causes the browser to send
    // an HTTP request and navigate to the resulting page.

    // React automatically passes the submit event object to this function.
    // The event parameter gives us access to information about the event
    // and allows us to control its default behavior.

    // event.preventDefault() prevents the browser's native form submission,
    // allowing us to manually handle the submission using fetch()
    // without reloading the page.
    async function saveNote(event: React.SubmitEvent<HTMLFormElement>){
        event.preventDefault()

        const note: NewNote = {
            Front: FrontSideNote,
            Back: BackSideNote
        }

        const sendNote = await NoteService.createNewNoteCard(note);


    }


    return(
        <>
            <div className="noteSectionGridBox">
                <section className="subject-div">
                    <h2>Filter Subjects</h2>
                    <ul>
                        <li>
                            <input type="checkbox"/>
                            Test
                        </li>
                    </ul>
                </section>
                <section>
                    <h2>New Note Card</h2>
                    {/* A list of subjects the user has created. Sub-cats should be displayed as well*/}
                    <ul>
                        <li>
                            <input type="checkbox"/>
                        </li>
                    </ul>
                    {/* Grammar buttons will be here. For like subscript, or smth*/}
                    <ul>
                        <label>Put horizontal list of grammar buttons here</label>
                    </ul>
                    {/*This is the new note section */}
                    <form onSubmit={saveNote}>
                      <label>Front of Card</label>
                        <textarea onChange={
                            e => setFrontSideNote(e.target.value)
                        }
                        ></textarea>
                        <label>Back of Card</label>
                        <textarea onChange={
                            e => setBackSideNote(e.target.value)
                        }
                        ></textarea>
                        <button type="submit">Save Card</button>
                    </form>
                </section>
                <section>
                    <h2>
                        Note output test
                    </h2>
                        <form onSubmit={getNote}>
                            <p>
                                {/*The ?. handles the null potential. userNote is the whole notecare
                                 so .back pulls the data from that */}
                                {userNote?.back}
                            </p>
                            <button type="submit">Just for testing</button>
                        </form>

                </section>

            </div>
        </>
    )


}