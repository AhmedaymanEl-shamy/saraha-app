import { DBRebository } from "../../db.repository.js";
import { Message } from "./message.model.js";


class MessageRepository extends DBRebository{
    constructor(){
        super(Message)
    }
}
export const messageRepository = new MessageRepository()