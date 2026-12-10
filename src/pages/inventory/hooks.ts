import { useLocation, useNavigate } from "@tanstack/react-router";
import { useCallback } from "react";
import { getHashParam, setHashParam } from "@/lib/hashParams";
import {
  DEFAULT_INVENTORY_SEARCH,
  INVENTORY_DETAILS_HASH_KEY,
  INVENTORY_ROUTE_PATH,
  type InventorySearchState,
} from "./constants";

export function useInventorySearchActions() {
  const navigate = useNavigate({ from: INVENTORY_ROUTE_PATH });

  const updateInventorySearch = useCallback(
    (patch: Partial<InventorySearchState>, options?: { replace?: boolean }) => {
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

  const resetInventorySearch = useCallback(() => {
    void navigate({
      search: DEFAULT_INVENTORY_SEARCH,
    });
  }, [navigate]);

  return {
    updateInventorySearch,
    resetInventorySearch,
  };
}

export function useInventoryDetailsActions() {
  const navigate = useNavigate({ from: INVENTORY_ROUTE_PATH });

  const openInventoryDetails = useCallback(
    (inventoryId: string) => {
      void navigate({
        to: ".",
        search: true,
        hash: (prevHash) => setHashParam(prevHash ?? "", INVENTORY_DETAILS_HASH_KEY, inventoryId),
        resetScroll: false,
        hashScrollIntoView: false,
      });
    },
    [navigate],
  );

  const closeInventoryDetails = useCallback(() => {
    void navigate({
      to: ".",
      search: true,
      hash: (prevHash) => setHashParam(prevHash ?? "", INVENTORY_DETAILS_HASH_KEY, null),
      replace: true,
      resetScroll: false,
      hashScrollIntoView: false,
    });
  }, [navigate]);

  return {
    openInventoryDetails,
    closeInventoryDetails,
  };
}

export function useSelectedInventoryId(): string | null {
  return useLocation({
    select: (location) => getHashParam(location.hash, INVENTORY_DETAILS_HASH_KEY),
  });
}
