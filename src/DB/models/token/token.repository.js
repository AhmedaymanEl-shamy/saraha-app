import { DBRebository } from "../../db.repository.js";
import { Token } from "./token.model.js";

class TokenRepository extends DBRebository {
  constructor() {
    super(Token);
  }
}

export const tokenRepository = new TokenRepository();
