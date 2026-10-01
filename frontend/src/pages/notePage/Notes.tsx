import "./noteStyles.css"
import {getNoteCard} from "./NoteService.ts";
import {useState} from "react";
import type {NoteCardInterface} from "./NoteCardInterface.ts";
import * as React from "react";
"/NoteService.ts"


export default function NotePage(){
    const [userNote, setUserNote] = useState<NoteCardInterface | null>(null)
    const [createFrontSideNote, setCreateFrontSideNote] = useState("");
    const [createBackSideNote, setCreateBackSideNote] = useState("");


    async function getNote(event: React.SubmitEvent<HTMLFormElement>){
        event.preventDefault()
        const noteFromBackend = await getNoteCard();
        setUserNote(noteFromBackend)
    }

    async function saveNote(){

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
                            e => setCreateFrontSideNote(e.target.value)
                        }
                        ></textarea>
                        <label>Back of Card</label>
                        <textarea onChange={
                            e => setCreateBackSideNote(e.target.value)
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