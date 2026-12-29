/*
 *  gd-tools - a set of programs to enhance goldendict for immersion learning.
 *  Copyright (C) 2023-2025 Ajatt-Tools
 *
 *  This program is free software: you can redistribute it and/or modify
 *  it under the terms of the GNU General Public License as published by
 *  the Free Software Foundation, either version 3 of the License, or
 *  (at your option) any later version.
 *
 *  This program is distributed in the hope that it will be useful,
 *  but WITHOUT ANY WARRANTY; without even the implied warranty of
 *  MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 *  GNU General Public License for more details.
 *
 *  You should have received a copy of the GNU General Public License
 *  along with this program.  If not, see <https://www.gnu.org/licenses/>.
 */

use crate::util::{escape_html, html_wrapper, parse_args, GdToolsError, Result};
use regex::{Captures, Regex};
use reqwest::blocking::Client;
use serde_json::{json, Value};
use std::collections::HashMap;
use std::sync::OnceLock;
use std::time::Duration;

const ANKICONNECT_ADDR: &str = "127.0.0.1:8765";
const TIMEOUT_SECONDS: u64 = 3;
const HELP_TEXT: &str = r#"usage: gd-tools ankisearch [OPTIONS]

Search your Anki collection and output cards that match query.

OPTIONS
  --field-name NAME    optional field to limit search to.
  --deck-name NAME     optional deck to limit search to.
  --show-fields F1,F2  optional comma-separated list of fields to show.
  --word WORD          required search term

EXAMPLES
gd-tools ankisearch --field-name VocabKanji --word %GDWORD%
gd-tools ankisearch --deck-name Mining --word %GDWORD%
"#;

const CSS_STYLE: &str = r#"
.gd-table-wrap {
  max-width: 100%;
  overflow-x: auto;
}
.gd-ankisearch-table {
  font-family: arial, sans-serif;
  border-collapse: collapse;
  border-spacing: 0;
  max-width: 100%;
  width: 100%;
  overscroll-behavior-inline: contain;
  margin: 0 auto;
}
.gd-ankisearch-table td,
.gd-ankisearch-table th {
  border: 1px solid #dddddd;
  text-align: left;
  padding: 4px;
}
.gd-ankisearch-table tr:nth-child(odd) {
  background-color: #dddddd55;
}
.gd-ankisearch-table tr:first-child {
  background-color: #00000011;
}
.gd-ankisearch-table tr.new {
  border-bottom: 2px solid #3b82f6;
  background-color: #3b82f611;
}
.gd-ankisearch-table tr.learning {
  border-bottom: 2px solid #dc2626;
  background-color: #dc262611;
}
.gd-ankisearch-table tr.review {
  border-bottom: 2px solid #16a34a;
  background-color: #16a34a11;
}
.gd-ankisearch-table tr.buried {
  border-bottom: 2px solid #858585;
  background-color: #85858511;
}
.gd-ankisearch-table tr.suspended {
  border-bottom: 2px solid #ffe88d;
  background-color: #ffe88d11;
}
.gd-ankisearch-table img {
  max-height: 200px;
  max-width: 200px;
}
.gd-ankisearch-table a {
  color: #1b2c5d;
  text-decoration: none;
}
.gd-ankisearch-table a:hover {
  filter: hue-rotate(-20deg) brightness(120%);
}
.gd-tag-link:not(:last-of-type)::after {
  content: ", ";
}
"#;

#[derive(Debug)]
struct CardInfo {
    id: u64,
    queue: i64,
    card_type: i64,
    deck_name: String,
    fields: HashMap<String, String>,
    note_id: u64,
}

/// Execute an AnkiConnect API call.
fn call_ankiconnect(action: &str, params: Value) -> Result<Value> {
    let client = Client::builder()
        .timeout(Duration::from_secs(TIMEOUT_SECONDS))
        .build()?;

    let request = json!({
        "action": action,
        "version": 6,
        "params": params
    });

    let response: Value = client
        .post(format!("http://{}", ANKICONNECT_ADDR))
        .json(&request)
        .send()?
        .error_for_status()?
        .json()?;

    let error = response.get("error").ok_or_else(|| {
        GdToolsError::ServiceUnavailable("Invalid response from AnkiConnect: missing error".into())
    })?;
    if !error.is_null() {
        return Err(GdToolsError::ServiceUnavailable(format!(
            "AnkiConnect error: {}",
            error.as_str().unwrap_or(&error.to_string())
        )));
    }

    response.get("result").cloned().ok_or_else(|| {
        GdToolsError::ServiceUnavailable("Invalid response from AnkiConnect: missing result".into())
    })
}

fn build_search_query(word: &str, field_name: Option<&str>, deck_name: Option<&str>) -> String {
    let escape_query_value = |value: &str| value.replace('\\', "\\\\").replace('"', "\\\"");
    let mut query = if let Some(field_name) = field_name.filter(|name| !name.is_empty()) {
        format!(
            "\"{}:*{}*\"",
            escape_query_value(field_name),
            escape_query_value(word)
        )
    } else {
        word.to_string()
    };

    if let Some(deck_name) = deck_name.filter(|name| !name.is_empty()) {
        query = format!("\"deck:{}\" {}", escape_query_value(deck_name), query);
    }
    query
}

fn parse_card_info(card: &Value) -> Result<CardInfo> {
    let invalid_card =
        || GdToolsError::ServiceUnavailable("Invalid card data from AnkiConnect".into());
    let fields = card
        .get("fields")
        .and_then(Value::as_object)
        .ok_or_else(invalid_card)?
        .iter()
        .map(|(name, value)| {
            value
                .get("value")
                .and_then(Value::as_str)
                .map(|content| (name.clone(), content.to_string()))
                .ok_or_else(invalid_card)
        })
        .collect::<Result<HashMap<_, _>>>()?;

    Ok(CardInfo {
        id: card
            .get("cardId")
            .and_then(Value::as_u64)
            .ok_or_else(invalid_card)?,
        queue: card
            .get("queue")
            .and_then(Value::as_i64)
            .ok_or_else(invalid_card)?,
        card_type: card
            .get("type")
            .and_then(Value::as_i64)
            .ok_or_else(invalid_card)?,
        deck_name: card
            .get("deckName")
            .and_then(Value::as_str)
            .ok_or_else(invalid_card)?
            .to_string(),
        fields,
        note_id: card
            .get("note")
            .and_then(Value::as_u64)
            .ok_or_else(invalid_card)?,
    })
}

fn fetch_card_ids(query: &str) -> Result<Vec<u64>> {
    let result = call_ankiconnect("findCards", json!({ "query": query }))?;
    result
        .as_array()
        .ok_or_else(|| {
            GdToolsError::ServiceUnavailable("Invalid card ID list from AnkiConnect".into())
        })?
        .iter()
        .map(|id| {
            id.as_u64().ok_or_else(|| {
                GdToolsError::ServiceUnavailable("Invalid card ID returned by AnkiConnect".into())
            })
        })
        .collect()
}

fn fetch_cards_info(card_ids: &[u64]) -> Result<Vec<CardInfo>> {
    let result = call_ankiconnect("cardsInfo", json!({ "cards": card_ids }))?;
    result
        .as_array()
        .ok_or_else(|| {
            GdToolsError::ServiceUnavailable("Invalid card information from AnkiConnect".into())
        })?
        .iter()
        .map(parse_card_info)
        .collect()
}

fn fetch_media_dir_path() -> Result<String> {
    call_ankiconnect("getMediaDirPath", json!({}))?
        .as_str()
        .map(str::to_string)
        .ok_or_else(|| {
            GdToolsError::ServiceUnavailable("Invalid media directory path from AnkiConnect".into())
        })
}

fn fetch_note_tags(note_id: u64) -> Result<Vec<String>> {
    let result = call_ankiconnect("getNoteTags", json!({ "note": note_id }))?;
    result
        .as_array()
        .ok_or_else(|| {
            GdToolsError::ServiceUnavailable("Invalid note tags from AnkiConnect".into())
        })?
        .iter()
        .map(|tag| {
            tag.as_str().map(str::to_string).ok_or_else(|| {
                GdToolsError::ServiceUnavailable("Invalid note tag returned by AnkiConnect".into())
            })
        })
        .collect()
}

fn determine_card_class(queue: i64, _card_type: i64) -> &'static str {
    match queue {
        0 => "new",
        1 | 3 => "learning",
        2 => "review",
        -2 | -3 => "buried",
        -1 => "suspended",
        _ => "",
    }
}

fn gd_format(field_content: &str, media_dir_path: &str) -> String {
    static IMAGE_SOURCE: OnceLock<Regex> = OnceLock::new();
    static LINK_TEXT_UNDESIRABLES: OnceLock<Regex> = OnceLock::new();

    let image_source = IMAGE_SOURCE.get_or_init(|| {
        Regex::new(r#"(?i)(<img\b[^>]*?\bsrc\s*=\s*)(["'])([^"']*)(["'])"#)
            .expect("valid image source regex")
    });
    let formatted_content = image_source.replace_all(field_content, |captures: &Captures<'_>| {
        let source = &captures[3];
        let lower_source = source.to_ascii_lowercase();
        let source = if lower_source.starts_with("http://")
            || lower_source.starts_with("https://")
            || lower_source.starts_with("file://")
            || lower_source.starts_with("data:")
        {
            source.to_string()
        } else {
            format!(
                "file://{}/{}",
                media_dir_path.trim_end_matches('/'),
                source.trim_start_matches('/')
            )
        };
        format!(
            "{}{}{}{}",
            &captures[1],
            &captures[2],
            escape_html(&source),
            &captures[4]
        )
    });

    let undesirable = LINK_TEXT_UNDESIRABLES.get_or_init(|| {
        Regex::new(r#"\[sound:|\]|<[^<>]+>|["'.,!?]+|…|。|、|！|？|　|・|～|\(|\)"#)
            .expect("valid field text regex")
    });
    let link_text = undesirable.replace_all(field_content, " ");
    let link_text = link_text.trim();

    if link_text.is_empty() {
        formatted_content.into_owned()
    } else {
        format!(
            "<a href=\"ankisearch:{}\">{}</a>",
            escape_html(link_text),
            formatted_content
        )
    }
}

fn format_tags(tags: &[String]) -> String {
    tags.iter()
        .map(|tag| {
            format!(
                "<a class=\"gd-tag-link\" href=\"ankisearch:tag:{}\">{}</a>",
                escape_html(tag),
                escape_html(tag)
            )
        })
        .collect()
}

fn format_anki_results(
    cards: &[CardInfo],
    show_fields: &[String],
    note_tags: &HashMap<u64, Vec<String>>,
    media_dir_path: &str,
) -> String {
    let mut html = String::from(
        "<div class=\"gd-table-wrap\"><table class=\"gd-ankisearch-table\"><tr><th>Card ID</th><th>Deck name</th>",
    );
    for field in show_fields {
        html.push_str(&format!("<th>{}</th>", escape_html(field)));
    }
    html.push_str("<th>Tags</th></tr>");

    for card in cards {
        html.push_str(&format!(
            "<tr class=\"{}\"><td><a href=\"ankisearch:cid:{}\">{}</a></td><td>{}</td>",
            determine_card_class(card.queue, card.card_type),
            card.id,
            card.id,
            escape_html(&card.deck_name)
        ));
        for field in show_fields {
            let content = card
                .fields
                .get(field)
                .filter(|content| !content.is_empty())
                .map(|content| gd_format(content, media_dir_path))
                .unwrap_or_else(|| "Not present".to_string());
            html.push_str(&format!("<td>{}</td>", content));
        }
        let tags = note_tags
            .get(&card.note_id)
            .map(|tags| format_tags(tags))
            .unwrap_or_default();
        html.push_str(&format!("<td>{}</td></tr>", tags));
    }

    html.push_str("</table></div>");
    html_wrapper(&html, Some(CSS_STYLE))
}

fn print_cards_info(args: &[String]) -> Result<()> {
    let parsed_args = parse_args(args);
    let word = parsed_args
        .get("word")
        .filter(|word| !word.is_empty())
        .ok_or_else(|| GdToolsError::MissingArgument("--word".into()))?;
    let show_fields = parsed_args
        .get("show-fields")
        .map(|fields| fields.split(',').map(str::to_string).collect())
        .unwrap_or_else(|| vec!["Front".to_string(), "Back".to_string()]);
    let query = build_search_query(
        word,
        parsed_args.get("field-name").map(String::as_str),
        parsed_args.get("deck-name").map(String::as_str),
    );

    let card_ids = fetch_card_ids(&query)?;
    if card_ids.is_empty() {
        println!("No cards found.");
        return Ok(());
    }

    let media_dir_path = fetch_media_dir_path()?;
    let cards = fetch_cards_info(&card_ids)?;
    let mut note_tags = HashMap::new();
    for card in &cards {
        if !note_tags.contains_key(&card.note_id) {
            note_tags.insert(card.note_id, fetch_note_tags(card.note_id)?);
        }
    }

    println!(
        "{}",
        format_anki_results(&cards, &show_fields, &note_tags, &media_dir_path)
    );
    Ok(())
}

pub fn search_anki_cards(args: &[String]) {
    if args.is_empty()
        || args.contains(&String::from("--help"))
        || args.contains(&String::from("-h"))
    {
        println!("{}", HELP_TEXT);
        return;
    }

    if let Err(error) = print_cards_info(args) {
        eprintln!("Error searching Anki: {}", error);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn example_card() -> CardInfo {
        CardInfo {
            id: 123,
            queue: 2,
            card_type: 2,
            deck_name: "Mining".into(),
            fields: HashMap::from([
                ("Front".into(), "猫。<img src=\"cat.jpg\">".into()),
                ("Back".into(), "A cat".into()),
            ]),
            note_id: 456,
        }
    }

    #[test]
    fn search_query_includes_field_and_deck_restrictions() {
        assert_eq!(
            build_search_query("猫", Some("VocabKanji"), Some("Mining Deck")),
            "\"deck:Mining Deck\" \"VocabKanji:*猫*\""
        );
    }

    #[test]
    fn formats_card_details_and_links_media_and_tags() {
        let cards = vec![example_card()];
        let tags = HashMap::from([(456, vec!["mining".into()])]);
        let html = format_anki_results(
            &cards,
            &["Front".into(), "Missing".into()],
            &tags,
            "/anki/collection.media",
        );

        assert!(html.contains("ankisearch:cid:123"));
        assert!(html.contains("<td>Mining</td>"));
        assert!(html.contains("file:///anki/collection.media/cat.jpg"));
        assert!(html.contains("ankisearch:猫"));
        assert!(html.contains("<td>Not present</td>"));
        assert!(html.contains("ankisearch:tag:mining"));
        assert!(html.contains("class=\"review\""));
    }

    #[test]
    fn card_queue_maps_to_styling_class() {
        assert_eq!(determine_card_class(0, 0), "new");
        assert_eq!(determine_card_class(3, 1), "learning");
        assert_eq!(determine_card_class(2, 2), "review");
        assert_eq!(determine_card_class(-2, 2), "buried");
        assert_eq!(determine_card_class(-1, 2), "suspended");
    }
}
