import React, { useState, useEffect, useRef, useCallback } from "react";
import axios from "axios";

//Deck function
const Deck = () => {
     const [deck, setDeck] = useState(null);
     const [drawnCards, setDrawnCards] = useState([]);
     const [shuffleClicked, setShuffleClicked] = useState(false);
     const [timedDrawHappening, setTimedDrawHappening] = useState(false);
     const deckUrl = "https://deckofcardsapi.com/api/deck/new/";

     // GRAB A DECK
     useEffect(() => {
          async function getDeck() {
               const response = await axios.get(deckUrl);
               setDeck(response.data);
          }
          getDeck();
     }, []);

     // DRAW A CARD
     const drawACard = useCallback(async () => {
          if (!deck) return;
          if (deck.remaining === 0) return;
          const response = await axios.get(`https://deckofcardsapi.com/api/deck/${deck.deck_id}/draw/?count=1`);
          let card = response.data.cards[0];
          setDrawnCards((previousDrawnCards) => [...previousDrawnCards, card]);
          setDeck((previousDeckData) => ({ ...previousDeckData, remaining: response.data.remaining }));
     }, [deck]);

     // SHUFFLE
     useEffect(() => {
          if (!shuffleClicked || !deck) return;
          async function shuffleDeck() {
               const response = await axios.get(`https://deckofcardsapi.com/api/deck/${deck.deck_id}/shuffle/`);
               setDeck(response.data);
               setDrawnCards([]);
               setShuffleClicked(false);
          }
          shuffleDeck();
     }, [shuffleClicked, deck]);

     // TIMER AREA

     const timerId = useRef();
     useEffect(() => {
          if (timedDrawHappening === true) {
               timerId.current = setInterval(() => {
                    drawACard();
               }, 1000);
               return () => clearInterval(timerId.current);
          } else return;
     }, [timedDrawHappening, drawACard]);

     function startTimedDraw() {
          setTimedDrawHappening(true);
     }

     const stopTimedDraw = () => {
          setTimedDrawHappening(false);
          clearInterval(timerId.current);
     };

     // // TEST AREA

     // // Added this so I can see our drawn cards array while testing
     // useEffect(() => {
     //      console.log("drawnCards changed:", drawnCards);
     // }, [drawnCards]);

     // // Added this so I can see the deck while testing (need to remove this and BUTTON!)
     // function showDeck() {
     //      console.log(deck);
     // }

     // // TEST AREA END

     // Writing something to display the cards & buttons
     if (!deck) {
          return <div>Loading deck…</div>;
     }

     const noCardsLeft = deck.remaining === 0;
     const shufflingInProgress = shuffleClicked === true;

     return (
          <div className="main-container">
               <h1>CARDS</h1>
               <div className="buttons-bar">
                    {/* TEST AREA <button onClick={showDeck} alt="testing">
                         Show the Deck
                    </button> */}
                    <button onClick={drawACard} disabled={noCardsLeft} id="draw-a-card-button">
                         Draw A Card
                    </button>
                    <button onClick={() => setShuffleClicked(true)} disabled={shufflingInProgress} id="reshuffle-button">
                         Reshuffle All Cards
                    </button>
                    <button onClick={!timedDrawHappening || noCardsLeft ? startTimedDraw : stopTimedDraw} disabled={noCardsLeft} id="timed-draw-button">
                         {!timedDrawHappening || noCardsLeft ? "Start Timed Draw" : "Stop Timed Draw"}
                    </button>
               </div>
               <div>
                    {noCardsLeft ? (
                         <div className="card-display">
                              <p>No cards left to draw.</p>
                              <div className="card-stack-container">
                                   {drawnCards.map((card) => (
                                        <img src={card.image} key={card.code} className="card-img" />
                                   ))}
                              </div>
                         </div>
                    ) : (
                         <div className="card-stack-container">
                              {drawnCards.map((card) => (
                                   <img src={card.image} key={card.code} className="card-img" />
                              ))}
                         </div>
                    )}
               </div>
          </div>
     );
};
export default Deck;
