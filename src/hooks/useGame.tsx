import {
  availableCountriesForSetAtom,
  CountryProperties,
  GameState,
  gameStateAtom,
  initialGameState,
  questionSetAtom,
} from "@/state/game";
import { useAtom, useAtomValue } from "jotai";
// import { LngLatLike } from 'mapbox-gl';
import { Button } from "@/components/ui/button";
import { countries } from "@/lib/countries";
import { getCountriesBySet, getCountryByIso } from "@/lib/utils";
import { useCallback, useEffect, useRef, useState } from "react";
import { LngLatLike, MapRef } from "react-map-gl";
import { toast } from "./use-toast";

const pickARandomCountry = (gameState: GameState) => {
  const { pendingCountries } = gameState;

  const randomCountry =
    pendingCountries[Math.floor(Math.random() * pendingCountries.length)];
  return randomCountry;
};
function useGame() {
  const [gameState, setGameState] = useAtom(gameStateAtom);

  const mapRef = useRef<MapRef>(null);
  const availableCountriesForSet = useAtomValue(availableCountriesForSetAtom);
  const [lastClickedCountry, setLastClickedCountry] = useState<string | null>(
    null,
  );
  const setMapRef = useCallback((ref: MapRef) => {
    mapRef.current = ref;
  }, []);

  const questionSet = useAtomValue(questionSetAtom);

  const getMapRef = useCallback(() => mapRef.current, []);

  const resetGame = useCallback(() => {
    const availableCountries = getCountriesBySet(questionSet, 2);
    const newGame: GameState = {
      ...initialGameState,
      pendingCountries: availableCountries,
    };
    const randomCountry = pickARandomCountry(newGame);
    newGame.countryInQuestion = randomCountry;
    setGameState(newGame);
  }, [setGameState, questionSet]);

  useEffect(() => {
    resetGame();
  }, [questionSet]);

  const toggleGamePlay = () => {
    setGameState((prev) => ({ ...prev, isPlaying: !prev.isPlaying }));
  };

  const startGame = () => {
    setGameState((prev) => ({ ...prev, isPlaying: true }));
  };

  const endGame = () => {
    setGameState((prev) => ({ ...prev, isPlaying: false }));
  };

  const moveToCountry = useCallback(() => {
    const { countryInQuestion } = gameState;
    if (!countryInQuestion) {
      console.error("No country selected");
      return;
    }
    const map = mapRef?.current?.getMap?.();
    if (!map) {
      console.error("No map found");
      return;
    }
    const countryData = getCountryByIso(countryInQuestion.iso_3166_1);

    if (countryData && map) {
      const [minLng, minLat, maxLng, maxLat] = countryData.bbox;
      const center = [
        (minLng + maxLng) / 2,
        (minLat + maxLat) / 2,
      ] as LngLatLike;
      map.flyTo({
        center,
        zoom: map.getZoom(),
        essential: true,
      });
    }
  }, [mapRef]);

  useEffect(() => {
    const { isPlaying, correctCountries, errorCountries, pendingCountries } =
      gameState;
    if (isPlaying && pendingCountries.length === 0) {
      endGame();
      const { dismiss } = toast({
        title: "Finished!",
        description: `You finished the game! You got ${correctCountries.length} out of ${availableCountriesForSet.length} correct.`,
        variant: "default",
        duration: 5000,
        action: (
          <div className="flex gap-2">
            <Button
              size={"sm"}
              onClick={() => {
                resetGame();
                startGame();
                dismiss();
              }}
            >
              Play again
            </Button>
            {errorCountries.length > 0 && (
              <Button
                size={"sm"}
                onClick={() => {
                  startGame();
                  dismiss();
                }}
              >
                Try with missed
              </Button>
            )}
          </div>
        ),
      });
    }
  }, [availableCountriesForSet, endGame, gameState.isPlaying]);

  const checkAnswer = useCallback(
    (clickedCountry: string) => {
      const { countryInQuestion } = gameState;
      if (!countryInQuestion) {
        console.error("No country selected");
        return;
      }

      const nextGameState = { ...gameState };

      const clickedCountryData = countries[clickedCountry];

      const isCorrectAnswer = clickedCountry === countryInQuestion.iso_3166_1;

      if (isCorrectAnswer) {
        nextGameState.correctCountries.push(clickedCountryData);
        toast({
          title: "Correct!",
          description: "You found the country!",
          variant: "default",
          duration: 1000,
        });
      } else {
        nextGameState.errorCountries.push(clickedCountryData);
        const nextAttempts = nextGameState.attempts + 1;
        nextGameState.attempts = nextAttempts;
        if (nextAttempts >= nextGameState.maxAttempts) {
          nextGameState.attempts = 0;
          toast({
            title: "Incorrect!",
            description: "Moving to the correct country...",
            variant: "destructive",
            duration: 1000,
          });
          moveToCountry();
        } else {
          toast({
            title: "Incorrect!",
            description: "Try again!",
            variant: "destructive",
            duration: 1000,
          });
        }
      }
      nextGameState.pendingCountries = nextGameState.pendingCountries.filter(
        (c) => c.iso_3166_1 !== clickedCountry,
      );

      const nextQuestionLocation = pickARandomCountry(nextGameState);
      nextGameState.countryInQuestion = nextQuestionLocation;

      setGameState(nextGameState);
    },
    [gameState, setGameState, moveToCountry, pickARandomCountry],
  );

  const onCountryClick = useCallback(
    (countryProps: CountryProperties) => {
      if (!countryProps) {
        console.error("No country props");
        return;
      }
      setLastClickedCountry(countryProps.iso_3166_1);
      checkAnswer(countryProps.iso_3166_1);
    },
    [checkAnswer],
  );

  return {
    attempts: gameState.attempts,
    isPlaying: gameState.isPlaying,
    setAttempts: (attempts: number) => setGameState({ ...gameState, attempts }),
    resetGame,
    toggleGamePlay,
    startGame,
    endGame,
    questionLocation: gameState.countryInQuestion,
    mapRef,
    getMapRef,
    setMapRef,
    onCountryClick,
    playedLocations: gameState.correctCountries,
    availableLocations: gameState.pendingCountries,
    lastClickedCountry,
    setLastClickedCountry,
    gameState,
    setGameState,
  };
}

export default useGame;
