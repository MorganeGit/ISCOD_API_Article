const request = require("supertest");
const { app } = require("../server");
const jwt = require("jsonwebtoken");
const config = require("../config");
const mockingoose = require("mockingoose");
const Article = require("../api/articles/articles.schema");
const User = require("../api/users/users.model");

describe("tester API articles", () => {
  let token;

  const USER_ID = "507f1f77bcf86cd799439011";
  const ARTICLE_ID = "507f1f77bcf86cd799439012";

  const MOCK_USER = {
    _id: USER_ID,
    email: "test@test.com",
    role: "admin",
    password: "secret",
  };

  const MOCK_ARTICLE = {
    _id: ARTICLE_ID,
    title: "Premier article",
    content: "Contenu test",
    user: USER_ID,
    status: "draft",
  };

  beforeEach(() => {
    token = jwt.sign({ userId: USER_ID }, config.secretJwtToken);

    mockingoose(User).toReturn(MOCK_USER, "findOne");
    mockingoose(User).toReturn(MOCK_USER, "findById");

    mockingoose(Article).toReturn(MOCK_ARTICLE, "save");
    mockingoose(Article).toReturn(
      { ...MOCK_ARTICLE, title: "Article modifié" },
      "findOneAndUpdate"
    );
    mockingoose(Article).toReturn({ deletedCount: 1 }, "deleteOne");
  });

  test("[Articles] Create Article", async () => {
    const res = await request(app)
      .post("/api/articles")
      .send({
        title: "Premier article",
        content: "Contenu test",
        status: "draft",
      })
      .set("x-access-token", token);

    expect(res.status).toBe(201);
    expect(res.body.title).toBe("Premier article");
  });

  test("[Articles] Update Article", async () => {
    const res = await request(app)
      .put(`/api/articles/${ARTICLE_ID}`)
      .send({ title: "Article modifié" })
      .set("x-access-token", token);

    expect(res.status).toBe(200);
    expect(res.body.title).toBe("Article modifié");
  });

  test("[Articles] Delete Article", async () => {
    const res = await request(app)
      .delete(`/api/articles/${ARTICLE_ID}`)
      .set("x-access-token", token);

    expect(res.status).toBe(204);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });
});