import { DBRebository } from "../../db.repository.js";
import { User } from "./user.model.js";

class UserRepostiory extends DBRebository {
    constructor(){
        super(User);
    }
}


export const userRepostiory = new UserRepostiory()