const NotFoundError = require("../../errors/not-found");
const articlesService = require("./articles.service");

class ArticlesController {
    async create(req, res, next) {
        try {
        const data = req.body;

        // utilisateur connecte
        data.user = req.user.id;

        const article = await articlesService.create(data);

        // evenement en temps réel
        req.io.emit("article:create", article);

        res.status(201).json(article);
    } catch (err) {
        next(err);
        }

    }

    async update(req, res, next) {
        try {
            if (req.user.role !== "admin") {
                return res.status(403).json({ message: "Forbidden" });
            }
            const id = req.params.id;
            const data = req.body;

            const article = await articlesService.update(id, data);
            if (!article) throw new NotFoundError();

            // evenement en temps réel
            req.io.emit("article:update", article);

            res.json(article);
            
        } catch (err) {
            next(err);
        }
    }

    async delete(req, res, next) {
        try {
            if (req.user.role !== "admin") {
                return res.status(403).json({ message: "Forbidden" });
            }
            const id = req.params.id;

            await articlesService.delete(id);

            // evenement en temps réel
            req.io.emit("article:delete", { id });

            res.status(204).send();
            
        } catch (err) {
            next(err);
        }
    }
}

module.exports = new ArticlesController();