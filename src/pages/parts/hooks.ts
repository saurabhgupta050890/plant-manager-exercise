import { useLocation, useNavigate } from "@tanstack/react-router";
import { useCallback } from "react";
import { getHashParam, setHashParam } from "@/lib/hashParams";
import {
  DEFAULT_PARTS_SEARCH,
  PART_DETAILS_HASH_KEY,
  PARTS_ROUTE_PATH,
  type PartsSearchState,
} from "./constants";

export function usePartsSearchActions() {
  const navigate = useNavigate({ from: PARTS_ROUTE_PATH });

  const updatePartsSearch = useCallback(
    (patch: Partial<PartsSearchState>, options?: { replace?: boolean }) => {
      void navigate({
        replace: options?.replace,
        search: (prev) => ({
          ...prev,
          ...patch,
          page: patch.page ?? 1,
        }),
      });
    },
    [navigate],
  );

  const resetPartsSearch = useCallback(() => {
    void navigate({
      search: DEFAULT_PARTS_SEARCH,
    });
  }, [navigate]);

  return {
    updatePartsSearch,
    resetPartsSearch,
  };
}

export function usePartDetailsActions() {
  const navigate = useNavigate({ from: PARTS_ROUTE_PATH });

  const openPartDetails = useCallback(
    (partId: string) => {
      void navigate({
        to: ".",
        search: true,
        hash: (prevHash) => setHashParam(prevHash ?? "", PART_DETAILS_HASH_KEY, partId),
        resetScroll: false,
        hashScrollIntoView: false,
      });
    },
    [navigate],
  );

  const closePartDetails = useCallback(() => {
    void navigate({
      to: ".",
      search: true,
      hash: (prevHash) => setHashParam(prevHash ?? "", PART_DETAILS_HASH_KEY, null),
      replace: true,
      resetScroll: false,
      hashScrollIntoView: false,
    });
  }, [navigate]);

  return {
    openPartDetails,
    closePartDetails,
  };
}

export function useSelectedPartId(): string | null {
  return useLocation({
    select: (location) => getHashParam(location.hash, PART_DETAILS_HASH_KEY),
  });
}
