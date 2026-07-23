const asyncHandler = require('express-async-handler');
const { CmsPage, BlogPost, Faq } = require('../models/CmsPage');
const AppError = require('../utils/AppError');

// ---------- CMS Pages (About/Contact/Privacy/Terms) ----------
exports.getPage = asyncHandler(async (req, res, next) => {
  const page = await CmsPage.findOne({ slug: req.params.slug });
  if (!page) return next(new AppError('Page not found.', 404));
  res.status(200).json({ success: true, page });
});

exports.upsertPage = asyncHandler(async (req, res) => {
  const page = await CmsPage.findOneAndUpdate(
    { slug: req.params.slug },
    { ...req.body, slug: req.params.slug },
    { new: true, upsert: true, runValidators: true }
  );
  res.status(200).json({ success: true, page });
});

// ---------- Blog ----------
exports.getBlogPosts = asyncHandler(async (req, res) => {
  const posts = await BlogPost.find({ isPublished: true }).sort('-createdAt').populate('author', 'name');
  res.status(200).json({ success: true, posts });
});

exports.getBlogPost = asyncHandler(async (req, res, next) => {
  const post = await BlogPost.findOne({ slug: req.params.slug }).populate('author', 'name');
  if (!post) return next(new AppError('Blog post not found.', 404));
  res.status(200).json({ success: true, post });
});

exports.createBlogPost = asyncHandler(async (req, res) => {
  const post = await BlogPost.create({ ...req.body, author: req.user._id });
  res.status(201).json({ success: true, post });
});

exports.updateBlogPost = asyncHandler(async (req, res, next) => {
  const post = await BlogPost.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!post) return next(new AppError('Blog post not found.', 404));
  res.status(200).json({ success: true, post });
});

exports.deleteBlogPost = asyncHandler(async (req, res, next) => {
  const post = await BlogPost.findByIdAndDelete(req.params.id);
  if (!post) return next(new AppError('Blog post not found.', 404));
  res.status(200).json({ success: true, message: 'Blog post deleted.' });
});

// ---------- FAQ ----------
exports.getFaqs = asyncHandler(async (req, res) => {
  const faqs = await Faq.find().sort('order');
  res.status(200).json({ success: true, faqs });
});

exports.createFaq = asyncHandler(async (req, res) => {
  const faq = await Faq.create(req.body);
  res.status(201).json({ success: true, faq });
});

exports.updateFaq = asyncHandler(async (req, res, next) => {
  const faq = await Faq.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!faq) return next(new AppError('FAQ not found.', 404));
  res.status(200).json({ success: true, faq });
});

exports.deleteFaq = asyncHandler(async (req, res, next) => {
  const faq = await Faq.findByIdAndDelete(req.params.id);
  if (!faq) return next(new AppError('FAQ not found.', 404));
  res.status(200).json({ success: true, message: 'FAQ deleted.' });
});
