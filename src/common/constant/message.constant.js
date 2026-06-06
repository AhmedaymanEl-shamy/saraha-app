const generateMessage = (entity)=>{

    return  {
        alreadyExist : `${entity} already exists`,
        notFound : `${entity} not found,`,
        created : `${entity} created succesfully`,
        updated : `${entity} updated succesfully`,
        deleted : `${entity} deleted succesfully`,
        failToCreate : `fail to created ${entity}`,
        failoupdate : `fail to update ${entity}`,
        failoDelet : `fail to delete ${entity}`
    }

}

export const SYS_MESSAGE = {
    user:generateMessage("user"),
    product:generateMessage("product"),
    message:generateMessage("message")

}