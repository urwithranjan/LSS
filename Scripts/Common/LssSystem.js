/* 
* Project: Legal Solutions Suite
* Description: 
* 
* Copyright ©2016 Computer Sciences Corporation. All rights reserved.
*/

var localStorageService = (function () {
    var prefix = "CSC.LSS"; //storageKey ? storageKey : "CSC.LSS";
    var prefixLength = prefix.length;
    var localSS = {};
    localSS.add = function (key, value) {
        if (angular.isObject(value) || angular.isArray(value)) {
            value = angular.toJson(value);
        }
        if (key == 'userProfileData' || key == 'commonLabels' || key == 'sourceCatCodes' || key == 'username' || key == 'pass' || key == 'rememberme' || key == 'envdata' || key == 'VersionNo'
            || key == 'BuildNo' || key == 'requiredFields' || key == 'screenConfigInfo' || key == 'HeaderData' || key == 'HelpDetails' || key == 'HelpFiles' || key == 'CssThemes' || key == 'quickAccessHeaderData' ||
            key == 'commondata' || key == 'lfLoginStatus') {
            localStorage.setItem(prefix + key, value);
        } else {
            sessionStorage.setItem(prefix + key, value);
        }
    };
    localSS.get = function (key) {
        try {
            var item;
            if (key == 'userProfileData' || key == 'commonLabels' || key == 'sourceCatCodes' || key == 'username' || key == 'pass' || key == 'rememberme' || key == 'envdata' || key == 'VersionNo'
                || key == 'BuildNo' || key == 'requiredFields' || key == 'screenConfigInfo' || key == 'HeaderData' || key == 'HelpDetails' || key == 'HelpFiles' || key == 'CssThemes' || key == 'quickAccessHeaderData' ||
                key == 'commondata' || key == 'lfLoginStatus') {
                item = localStorage.getItem(prefix + key);
            } else {
                item = sessionStorage.getItem(prefix + key);
            }
            if (!item || item === 'null') {
                return null;
            }
            if (item.charAt(0) === "{" || item.charAt(0) === "[") {
                return angular.fromJson(item);
            }
            return item;
        } catch (e) {
            return null;
        }
    };
    localSS.remove = function (key) {
        if (key == 'userProfileData' || key == 'commonLabels' || key == 'sourceCatCodes' || key == 'username' || key == 'pass' || key == 'rememberme' || key == 'envdata' || key == 'VersionNo'
            || key == 'BuildNo' || key == 'requiredFields' || key == 'screenConfigInfo' || key == 'HeaderData' || key == 'HelpDetails' || key == 'HelpFiles' || key == 'CssThemes' || key == 'quickAccessHeaderData' ||
            key == 'commondata' || key == 'lfLoginStatus') {
            localStorage.removeItem(prefix + key);
        }
        else {
            sessionStorage.removeItem(prefix + key);
        }
    };
    localSS.clearAll = function () { for (var key in localStorage) { if (key.substr(0, prefixLength) === prefix) { try { this.remove(key.substr(prefixLength)); } catch (e) { } } } return true; };
    return localSS;
})();

function GetScreenLocalizationLabels(sScreenName) {
    return localStorageService.get("commonLabels");
}

function GetScreenRequiredFieldsLabels(sScreenName) {
    return localStorageService.get("requiredFields")[sScreenName];
}
var ALT = 18, ALT_A = 65, ALT_B = 66, ALT_C = 67, ALT_D = 68, ALT_E = 69, ALT_F = 70,
    ALT_G = 71, ALT_H = 72, ALT_I = 73, ALT_J = 74, ALT_K = 75, ALT_L = 76, ALT_M = 77,
    ALT_N = 78, ALT_O = 79, ALT_P = 80, ALT_Q = 81, ALT_R = 82, ALT_S = 83, ALT_T = 84,
    ALT_U = 85, ALT_V = 86, ALT_W = 87, ALT_X = 88, ALT_Y = 89, ALT_Z = 90;

var lssMvcApp = angular.module('lssMvc', ['kendo.directives', 'oc.lazyLoad', 'ui.router', 'ngRoute', 'ui.bootstrap']);

lssMvcApp.factory('lssAPIFactory', function ($http) {
    return {
        lssAPIConnect: function (RestVerb, sUrl, pData, canceler) {
            //return $.ajax({
            //    url: sUrl,
            //    data: pData,
            //    dataType: "json"
            //});
            return $http({
                method: RestVerb,
                url: sUrl,
                params: pData,
                timeout: canceler ? canceler.promise : null
            });
        }
    }
});

lssMvcApp.factory('ngClipboard', function ($compile, $rootScope, $document) {
    return {
        toClipboard: function (element) {

            var copyElement = angular.element('<span id="ngClipboardCopyId">' + element + '</span>');
            var body = $document.find('body').eq(0);
            body.append($compile(copyElement)($rootScope));

            var ngClipboardElement = angular.element(document.getElementById('ngClipboardCopyId'));
            console.log(ngClipboardElement);
            var range = document.createRange();

            range.selectNode(ngClipboardElement[0]);

            window.getSelection().removeAllRanges();
            window.getSelection().addRange(range);

            var successful = document.execCommand('copy');

            var msg = successful ? 'successful' : 'unsuccessful';
            console.log('Copying text command was ' + msg);
            window.getSelection().removeAllRanges();

            copyElement.remove();
        }
    }
});

lssMvcApp.factory('lssCache', function ($cacheFactory) {

    return $cacheFactory('lssCache', {
        capacity: 50
    });

});

lssMvcApp.service('commonLssService', function ($http, $location, $q, $rootScope, lssAPIFactory, lssCache) {
    var commonLssService = {};
    var currentGridId = '';
    var gridNames = {};
    var title = "";
    var letterFormatState = {};
    var pageKey = "";
    var matterStatus = "";
    var matterId = "";
    var fieldSettings = {};
    var labelData = {};
    var fieldSettingsRequestCanceler = null;
    var requiredFieldsMissing = [];
    var RequiredFieldList = [];
    var requiredCounter = 0;
    var requiredChecked = 0;
    var requiredCheckCallback = null;
    var requiredListeners = [];
    var popupOpen = false;
    var parameters = {};
    var timers = {};
    var columnsOrder = [];
    var PhaseList = ["ANA", "RVW", "RES", "FIN", "IRE", "RCO"];
    var colObj;


    commonLssService.getParentCompany = function () {
        const key = 'parentCompanyData'
        let cache = lssCache.get(key);
        if (!cache) {
            $.ajax({
                url: getParentCompanyOptions,
                data: {
                    envId: localStorageService.get("userProfileData").EnvId
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    lssCache.put(key, result);
                    cache = result;
                }
            });
        }
        return cache;
    };

    commonLssService.getMaintenanceProcessOptions = function (phaseCode) {
        const key = 'MaintenanceProcessOptions' + phaseCode;
        let cache = lssCache.get(key);

        if (!cache) {
            $.ajax({
                url: getMaintenanceProcessOptsAPI,
                data: {
                    envId: localStorageService.get("userProfileData").EnvId,
                    userGrpId: localStorageService.get("userProfileData").UserGroupId,
                    sPageLoc: "../_LaHtml/invoicePhaseTransponder2.htm?component=" + phaseCode,
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    lssCache.put(key, result);
                    cache = result;
                }
            });
        }
        return cache;
    }

    commonLssService.getSystemParentCompanyOptions = function () {
        const key = 'systemParentCompanyOptions'
        let cache = lssCache.get(key);

        if (!cache) {
            $.ajax({
                url: getsystemparentcoAPI,
                data: {
                    envId: localStorageService.get("userProfileData").EnvId
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    lssCache.put(key, result);
                    cache = result;
                }
            });
        }

        return cache;
    }

    commonLssService.getMatterInfoSupportData = function () {
        const key = 'matterInfoSupportData'
        let cache = lssCache.get(key);

        if (!cache) {
            $.ajax({
                url: getMatterInfoSupportDataAPI,
                dataType: "json",
                async: false,
                success: function (result) {
                    lssCache.put(key, result);
                    cache = result;
                }
            });
        }

        return cache;
    };

    commonLssService.getInvoiceFilterActualValues = function (phaseCode) {
        //debugger;
        const key = 'InvoiceFilterActualValues' + phaseCode;
        let cache = lssCache.get(key);

        if (!cache) {
            $.ajax({
                url: getinvoicesupportdataAPI,
                data: {
                    envId: localStorageService.get("userProfileData").EnvId,
                    companyTypeCode: localStorageService.get("userProfileData").CompanyTypeCode,
                    companyId: localStorageService.get("userProfileData").CompanyId,
                    employeeId: localStorageService.get("userProfileData").EmployeeId,
                    phaseCode: phaseCode
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    lssCache.put(key, result);
                    cache = result;
                }
            });
        }

        return cache;

    }

    commonLssService.IsThirdPartyAddDisabled = function () {
        const key = 'IsThirdPartyAddDisabled';
        let cache = lssCache.get(key);

        if (typeof cache == "undefined") {
            $.ajax({
                url: IsThirdPartyAddDisabledAPI,
                data: {
                    iEnvId: localStorageService.get("userProfileData").EnvId,
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    lssCache.put(key, result);
                    cache = result;
                },
                error: function (result) {
                }
            });
        }
        return cache;
    }

    commonLssService.ToDoCatId = 0;
    commonLssService.isGroupingShowed = true;

    commonLssService.startTimer = function (label) {
        if (!performanceDebugging)
            return;
        if (timers[label])
            console.log("Invalid timing usage.  A label cannot be used multiple times concurrently.  Data will not be accurate.");
        timers[label] = performance.now();
    }

    commonLssService.endTimer = function (label) {
        if (!performanceDebugging)
            return;
        if (!timers[label])
            console.log("Invalid timing usage.  Cannot end a timer before it starts.  Data may not be accurate");
        console.log(label + ": " + (performance.now() - timers[label]));
        delete timers[label];
    }

    commonLssService.getTitle = function () {
        return title;
    };
    commonLssService.setTitle = function (newTitle) {
        title = newTitle;
    };

    commonLssService.isPopupOpen = function () {
        return popupOpen;
    }

    commonLssService.setPopupParameters = function (newparameters) {
        parameters = newparameters;
    };

    commonLssService.getPopupParameters = function () {
        return parameters;
    };

    commonLssService.showInWindow = function (ctrl, window, sTitle, sUrl, sWidth, sHeight, onActivate, onClose, onMinimize, onMaximize) {
        popupOpen = true;
        ctrl.html("");
        window.unbind("activate");
        window.unbind("close");
        window.unbind("minimize");
        window.unbind("maximize");

        if (onActivate)
            window.bind("activate", onActivate);
        if (onClose)
            window.bind("close", function (e) { popupOpen = false; onClose(e) });
        else
            window.bind("close", function (e) { popupOpen = false; });

        if (onMinimize)
            window.bind("minimize", function (e) { onMinimize(e) });

        if (onMaximize)
            window.bind("maximize", function (e) { onMaximize(e) });

        window.setOptions({
            width: sWidth,
            height: sHeight,
            iframe: false,
            resizable: true,
            modal: false,
            actions: ["Minimize", "Maximize", "Close"]
        });
        window.refresh({
            url: sUrl
        });

        window.title(sTitle);
        window.open().center();

        return window;
    }

    commonLssService.showInModalWindow = function (ctrl, window, sTitle, sUrl, sWidth, sHeight, onActivate, onClose) {
        popupOpen = true;
        ctrl.html("");
        window.unbind("activate");
        window.unbind("close");
        if (onActivate)
            window.bind("activate", onActivate);
        if (onClose)
            window.bind("close", function (e) { popupOpen = false; onClose(e) });
        else
            window.bind("close", function (e) { popupOpen = false; });

        window.setOptions({
            width: sWidth,
            height: sHeight,
            iframe: false,
            resizable: true
        });
        window.refresh({
            url: sUrl
        });
        window.title(sTitle);
        window.open().center();

        return window;
    }

    commonLssService.LetterPanelId = "";
    commonLssService.SysName = "";
    commonLssService.getLetterFormatState = function () {
        return letterFormatState;
    };
    commonLssService.setLetterFormatState = function (state) {

        letterFormatState = state;
    }

    commonLssService.lssAPIConnect = function (RestVerb, sUrl, pData) {
        return $http({
            method: RestVerb,
            url: sUrl,
            params: pData
        });
    }
    commonLssService.getTarget = function () {
        return $location.path();
    };

    commonLssService.lssChildGridConfig = function (gridId) {
        if (typeof gridId === 'undefined') {
            gridId = '';
        }
        return {
            dataBound: function (e) {
                //$(".k-grouping-header").hide();
                //isGroupingShowed = false;
            },
            columnMenu: {
                columns: true, sortable: false
            },
            selectable: false, sortable: false, scrollable: {
                virtual: false
            }
        }
    }
    var grdLbl = localStorageService.get("commonLabels");

    if (localStorageService.get("userProfileData") != null) {
        $.ajax({
            url: getFileExtensionAPI,
            dataType: "json",
            data: {
                iEnvId: localStorageService.get("userProfileData").EnvId
            },
            async: false,
            success: function (result) {

            },
            error: function (result) {
            }
        });
    }
    commonLssService.lssgridDatabound = function (gridId, e) {
        $("#" + gridId).kendoTooltip({
            filter: "th",
            content: function (e) {
                var target = e.target; // element for which the tooltip is shown
                return $(target).text();
            }
        });
    }

    commonLssService.ColumnsDisplay = function (gridId) {
        var grid = $("#" + gridId).data("kendoGrid");
        $.grep(grid.options.columns, function (itemCO1, index) {
            if (itemCO1.hidden !== undefined) {
                if (itemCO1.hidden == true)
                    grid.hideColumn(itemCO1.field);
                else
                    grid.showColumn(itemCO1.field);
            }
        });
    }
    commonLssService.SetColumnOrderFromExistsCriteria = function (gridId, PhaseCD) {
        $.ajax({
            url: getGridColumnsExitsCriteriaAPI,
            data: {
                envID: localStorageService.get("userProfileData").EnvId,
                employeeId: localStorageService.get("userProfileData").EmployeeId,
                PhaseCode: PhaseCD
            },
            cache: false,
            async: true,
            success: function (result) {
                if (!result.ColumnOrder || result.ColumnOrder.length == 0) {
                    commonLssService.ColumnsDisplay(gridId);
                    return;
                }
                var columnsFromCriteria = [];
                var grid = $("#" + gridId).data("kendoGrid");
                var options = grid.options;
                $.grep(result.ColumnOrder, function (itemCO, index) {
                    $.grep(grid.options.columns, function (itemCol, index) {
                        if (itemCol.field == itemCO.ColumnKey) {
                            columnsFromCriteria.push(grid.options.columns[index]);
                        }
                        else if (itemCol.field == undefined && itemCO.ColumnKey == 'undefined') {
                            columnsFromCriteria.push(grid.options.columns[index]);
                        }

                    });
                });
                var EqualCols = true;
                if (result.ColumnOrder.length != grid.options.columns.length)
                    EqualCols = false;
                if (columnsFromCriteria.length > 0 && EqualCols) {
                    options.columns = columnsFromCriteria;
                    grid.setOptions(options);
                    $.grep(result.ColumnOrder, function (itemCO, index) {
                        if (itemCO.ColHidden == 'Y')
                            grid.hideColumn(itemCO.ColumnKey);
                        else
                            grid.showColumn(itemCO.ColumnKey);
                    });
                    if (PhaseList.includes(PhaseCD)) {
                        $("#" + gridId).kendoTooltip({
                            filter: ".k-grid-content td.hasTooltip ",
                            position: "right",
                            content: function (e) {
                                var dataItem = $("#theInvoiceGrid").data("kendoGrid").dataItem(e.target.closest("tr"));
                                var content = "<div class='textLeftAlign'>Matter Name: " + dataItem.MatterName + '<br/>';
                                content = content + "Division: " + dataItem.Division + '<br/>';
                                content = content + "Division Office: " + dataItem.DivisionOffice + '<br/>';
                                content = content + "Firm: " + dataItem.Firm + "</div>";
                                content = content + "Firm Office: " + dataItem.FirmOffice + "</div>";
                                return content;
                            }
                        });
                    }
                }
                else {
                    commonLssService.ColumnsDisplay(gridId);
                }
            }
        });
    }

    commonLssService.GetColumnToExistingCriteria = function (e, phaseCode) {
        var gridId = e.sender.element[0].id;
        columnsOrder = [];
        $.grep(e.sender.columns, function (itemCols, index) {
            columnsOrder.push({
                Sequence: index + 1, field: itemCols.field, title: itemCols.title, hidden: itemCols.hidden
            });
        });
        columnsOrder.splice(e.newIndex, 0, columnsOrder.splice(e.oldIndex, 1)[0]);
        var sequence = 0;
        var xmlString = '<col-order>';
        $.grep(columnsOrder, function (itemColOrder, index) {
            sequence++;
            var colHide;
            if (itemColOrder.hidden == true) colHide = "Y"; else colHide = "N";
            xmlString += '<field seq="' + sequence + '" id="' + itemColOrder.field + '" hidden="' + colHide + '">' + itemColOrder.title + '</field>';
        });
        xmlString = xmlString + '</col-order>';
        $.ajax({
            url: insertInvoiceColOrderCriteriaAPI,
            data: {
                envID: localStorageService.get("userProfileData").EnvId,
                employeeId: localStorageService.get("userProfileData").EmployeeId,
                phase: phaseCode,
                xmlColumnOrder: xmlString
            },
            async: true,
        });
    }

    commonLssService.SetColumnOrderFromCriteria = function (gridId) {
        var grdID = gridId;
        if (pageKey == "TDO")
            grdID = gridId + commonLssService.ToDoCatId;

        $.ajax({
            url: getGridColumnsCriteriaAPI,
            data: {
                envID: localStorageService.get("userProfileData").EnvId,
                employeeId: localStorageService.get("userProfileData").EmployeeId,
                GridId: grdID,
                PageKey: commonLssService.currentPageKey
            },
            cache: false,
            async: false,
            success: function (result) {
                if (!result.ColumnOrder || result.ColumnOrder.length == 0)
                    return;
                var columnsFromCriteria = [];
                var grid = $("#" + gridId).data("kendoGrid");
                var options = grid.options;
                $.grep(result.ColumnOrder, function (itemCO, index) {
                    $.grep(grid.options.columns, function (itemCol, index) {
                        if (result.ColumnOrder.length != grid.options.columns.length) {
                            for (var i = grid.options.columns.length; i > grid.options.columns.length; i--) {
                                columnsFromCriteria.push(grid.options.columns[index]);
                            }
                        }
                        if (result.ColumnOrder.length == grid.options.columns.length) {
                            if (itemCol.field == itemCO.ColumnKey) {
                                columnsFromCriteria.push(grid.options.columns[index]);
                            }
                            else if (itemCol.field == undefined && itemCO.ColumnKey == 'undefined') {
                                columnsFromCriteria.push(grid.options.columns[index]);
                            }

                        }
                    });
                });
                if (columnsFromCriteria.length > 0) {
                    options.columns = columnsFromCriteria;
                    grid.setOptions(options);
                    $.grep(result.ColumnOrder, function (itemCO, index) {
                        if (itemCO.ColHidden == 'Y') {
                            commonLssService.setHGridOrders = true;
                            grid.hideColumn(itemCO.ColumnKey);
                        }
                        else
                            grid.showColumn(itemCO.ColumnKey);
                    });

                    if (pageKey == "INSE" || pageKey == "INVHM") {
                        $("#" + gridId).kendoTooltip({
                            filter: ".k-grid-content td.hasTooltip",
                            position: "right",
                            content: function (e) {
                                var dataItem = $("#" + gridId).data("kendoGrid").dataItem(e.target.closest("tr"));
                                var content = "Firm Office: " + dataItem.FirmOffice + '<br/>';
                                content = content + "Division Office: " + dataItem.DivisionOffice + '<br/>';
                                content = content + "Division: " + dataItem.Division + '<br/>';
                                content = content + "Matter Name: " + dataItem.MatterName;
                                return content;
                            }
                        });
                    }

                }
            }
        });
    }

    commonLssService.GetColumnDetailToCriteria = function (e) {
        if (typeof e !== 'undefined') {
            var gridId = e.sender.element[0].id;
            if (pageKey == "TDO")
                gridId = e.sender.element[0].id + commonLssService.ToDoCatId;

            columnsOrder = [];
            $.grep(e.sender.columns, function (itemCols, index) {
                columnsOrder.push({
                    Sequence: index + 1, field: itemCols.field, title: itemCols.title, hidden: itemCols.hidden
                });
            });
            columnsOrder.splice(e.newIndex, 0, columnsOrder.splice(e.oldIndex, 1)[0]);
            var sequence = 0;
            var xmlString = '<col-order>';
            $.grep(columnsOrder, function (itemColOrder, index) {
                sequence++;
                var colHide;
                if (itemColOrder.hidden == true) colHide = "Y"; else colHide = "N";
                xmlString += '<field seq="' + sequence + '" id="' + itemColOrder.field + '" hidden="' + colHide + '">' + itemColOrder.title + '</field>';
            });
            xmlString = xmlString + '</col-order>';
            $.ajax({
                url: InsertGridColumnCriteriaAPI,
                data: {
                    envID: localStorageService.get("userProfileData").EnvId,
                    employeeId: localStorageService.get("userProfileData").EmployeeId,
                    CriteriaName: gridId,
                    Pagekey: commonLssService.currentPageKey,
                    CriteriaDesc: 'GRID - Column Order',
                    CriteriaXml: xmlString
                },
                async: true,
            });
        }
    };

    function removeColumnsFromGridColumnMenu(columns, eventArg) {
        var mylist = eventArg.container.find(".k-columns-item>ul li");
        var listitems = mylist.children('li').get();
        columns.forEach(function (col) {
            mylist.find("[data-field=" + col + "]").closest("li").addClass("hidden");
        })
    }

    commonLssService.lssGridConfig = function (lssExportFileName, gridId) {

        if (typeof lssExportFileName === 'undefined') {
            lssExportFileName = 'Export from grid';
        }
        if (typeof gridId === 'undefined') {
            gridId = '';
        }
        return {
            dataBound: function (e) {
                commonLssService.CheckGrid(lssExportFileName, gridId);
                //$(".k-grouping-header").hide();
                //isGroupingShowed = false;
            },
            columnMenu: {
                columns: true, sortable: false,
                messages: {
                    columns: grdLbl.gridFilterCol,
                    filter: grdLbl.gridFilter,
                    settings: grdLbl.gridColToolTip
                }
            },
            selectable: false, sortable: true, scrollable: {
                virtual: false
            },
            groupable: {
                messages: {
                    empty: grdLbl.grpMsg
                }
            },
            resizable: true,
            pageable: {
                pageSize: 100, pageSizes: [5, 10, 25, 50, 100], buttonCount: 3, input: true, refresh: true,
                messages: {
                    itemsPerPage: grdLbl.lblGrdItemPerPage,
                    display: "{0} - {1} of {2} " + (grdLbl.lblGrdItem || "Items"),
                    empty: grdLbl.lblEmptyGrid, page: grdLbl.lblGrdPage,
                    first: grdLbl.lblGoFrstPage || "Go to the first page",
                    previous: grdLbl.lblGoPrevPage || "Go to the previous page",
                    next: grdLbl.lblGoNextPage || "Go to the next page",
                    last: grdLbl.lblGolastPage || "Go to the last page",
                    refresh: grdLbl.lblRefresh || "Refresh",

                }
            },

            reorderable: true, filterable: {
                extra: false,
                messages: {
                    filter: grdLbl.lblGridFilter || "Filter",
                    clear: grdLbl.lblGridClear || "Clear",
                    info: grdLbl.lblGridInfo || "Show items with value that:"
                },
                operators: {
                    string: {
                        contains: grdLbl.lblGridContains || "Contains",
                        doesnotcontain: grdLbl.lblGridDoesnotcontain || "Does not contain",
                        eq: grdLbl.lblGridEq || "Is equal to",
                        neq: grdLbl.lblGridNeq || "Is not equal to",
                        startswith: grdLbl.lblGridStartswith || "Starts with",
                        endswith: grdLbl.lblGridEndswith || "Ends with",
                        isnull: grdLbl.lblGridIsnull || "Is null",
                        isnotnull: grdLbl.lblGridIsnotnull || "Is not null",
                        isempty: grdLbl.lblGridIsempty || "Is empty",
                        isnotempty: grdLbl.lblGridIsnotempty || "Is not empty"
                    },
                    number: {
                        eq: grdLbl.lblGridEq || "Is equal to",
                        neq: grdLbl.lblGridNeq || "Is not equal to",
                        gte: grdLbl.lblGridNmbrGte || "Is greater than or equal to",
                        gt: grdLbl.lblGridNmbrGt || "Is greater than",
                        lte: grdLbl.lblGridNmbrLte || "Is less than or equal to",
                        lt: grdLbl.lblGridNmbrLt || "Is less than",
                        isnull: grdLbl.lblGridIsnull || "Is null",
                        isnotnull: grdLbl.lblGridIsnotnull || "Is not null",
                    },
                    date: {
                        eq: grdLbl.lblGridEq || "Is equal to",
                        neq: grdLbl.lblGridNeq || "Is not equal to",
                        gte: grdLbl.lblGridDateGte || "Is after or equal to",
                        gt: grdLbl.lblGridDateGt || "Is after",
                        lte: grdLbl.lblGridDateLte || "Is before or equal to",
                        lt: grdLbl.lblGridDateLt || "Is before",
                        isnull: grdLbl.lblGridIsnull || "Is null",
                        isnotnull: grdLbl.lblGridIsnotnull || "Is not null",
                    },
                    enums: {
                        eq: grdLbl.lblGridEq || "Is equal to",
                        neq: grdLbl.lblGridNeq || "Is not equal to",
                        isnull: grdLbl.lblGridIsnull || "Is null",
                        isnotnull: grdLbl.lblGridIsnotnull || "Is not null",
                    }
                }
            },
            columnMenuInit: function (e) {
                var popup = e.container.data('kendoPopup');
                var menu = e.container.find(".k-menu").data("kendoMenu");
                menu.remove(".isGroupingShowed");
                menu.append([{
                    text: (commonLssService.isGroupingShowed ? (grdLbl.grdGrpHide || "Hide") : (grdLbl.grdGrpShow || "Show")) + " " + (grdLbl.grdGrouping || "grouping"), cssClass: "isGroupingShowed", spriteCssClass: "k-i-group"
                }]);
                var pCompanyName = '';
                pCompanyName = commonLssService.getParentCompany()[0].PARENT_COMPANY_NAME;
                if (pCompanyName.toUpperCase() != "SWYFFT") {
                    removeColumnsFromGridColumnMenu(["StrategyName"], e);
                }
                menu.bind("select", function (e) {
                    commonLssService.GetColumnDetailToCriteria(colObj);
                    if ($(e.item).text() === "Show grouping" || $(e.item).text() === "Hide grouping" || $(e.item).text() === "Montrer le groupement" || $(e.item).text() === "Cacher le groupement") {
                        $(".k-grouping-header").toggle();
                        commonLssService.isGroupingShowed = !commonLssService.isGroupingShowed;
                        $(".k-menu").each(function (index) {
                            var menu = $(this).data("kendoMenu");
                            if (typeof menu !== 'undefined') {
                                menu.remove(".isGroupingShowed");
                                menu.append([{
                                    text: (commonLssService.isGroupingShowed ? grdLbl.grdGrpHide : grdLbl.grdGrpShow) + " " + grdLbl.grdGrouping, cssClass: "isGroupingShowed", spriteCssClass: "k-i-group"
                                }]);
                            }
                        });
                        menu.close(); popup.close();
                    }
                });
            },
            columnReorder: function (e) {
                commonLssService.GetColumnDetailToCriteria(e);
            },
            columnHide: function (e) {
                colObj = e;
            },
            columnShow: function (e) {
                colObj = e;
            },
            excelExport: function (e) {
                var sheet = e.workbook.sheets[0];
                for (var i = 0; i < sheet.columns.length; i++) {
                    sheet.columns[i].autoWidth = true;
                }
                kendo.ui.progress($("#" + currentGridId), false);
            }
        }
    };

    commonLssService.CheckGrid = function (lssExportFileName) {
        commonLssService.CheckGrid(lssExportFileName, '');
    }

    commonLssService.CheckGrid = function (lssExportFileName, gridId) {
        if (lssExportFileName !== null && typeof lssExportFileName !== 'undefined') {
            commonLssService.lssExportFileName = lssExportFileName;
        }
        else {
            commonLssService.lssExportFileName = "ExportLSSData";
        }
        var grid;
        if (gridId) {
            grid = $("#" + gridId).data("kendoGrid");
        } else {
            grid = $(".k-grid").data("kendoGrid");
        }
        if (grid !== null && typeof grid !== 'undefined' && grid.element.find('.exportMenuTarget-' + grid.element[0].id).length == 0) {
            gridNames[grid.element[0].id] = commonLssService.lssExportFileName;
            commonLssService.AttachExportMenuToGrid(grid.element[0].id);
        }
        else if (grid !== null && typeof grid !== 'undefined' && grid.element.find('.exportMenuTarget-' + grid.element[0].id).length > 0) {
            gridNames[grid.element[0].id] = commonLssService.lssExportFileName;
        }

    }

    commonLssService.AttachExportMenuToGrid = function (gridId) {

        var attachTo;
        if (gridId) {
            attachTo = $('#' + gridId).find('.k-pager-refresh');
            if (typeof attachTo === 'undefined' || attachTo.length === 0) {
                attachTo = $('#' + gridId).find('.k-pager-info');
                if (typeof attachTo === 'undefined' || attachTo.length === 0) {
                    attachTo = $('.k-pager-refresh');
                }
            }
        } else {
            attachTo = $('.k-pager-refresh');
            if (typeof attachTo === 'undefined' || attachTo.length === 0) {
                attachTo = $('.k-pager-info');
            }
            gridId = "";
        }
        attachTo.before('<a href="#" title="' + grdLbl.lblExport + '" class="k-pager-refresh k-link exportMenuTarget-' + gridId + '"><span id="exportMenuTarget-' + gridId + '" class="k-icon k-i-excel">Export</span></a>');

        $('.exportMenuTarget-' + gridId).unbind('click');
        $('.exportMenuTarget-' + gridId).bind('click', function (event) {
            event.preventDefault();
            event.stopPropagation();
            var regex = /^exportMenuTarget-/
            var gridIds = $.grep(event.currentTarget.classList, function (e) {
                return regex.test(e);
            });
            if (typeof gridIds !== 'undefined' && gridIds.length > 0) {
                currentGridId = gridIds[0].split('-')[1];
            }
            var offset = $(this).offset();
            var contextMenu = $("#context-menu").data("kendoContextMenu");
            var grid = $("#" + currentGridId).data("kendoGrid");
            if (grid !== null) {
                if (grid.dataSource.total() > grid._data.length) {
                    $("#context-menu").find(".lssExcelAll").parent().show();
                    $("#context-menu").find(".lssPdfAll").parent().show();
                } else {
                    $("#context-menu").find(".lssExcelAll").parent().hide();
                    $("#context-menu").find(".lssPdfAll").parent().hide();
                }
            }
            contextMenu.open(offset.left - 80, offset.top + 28);
            contextMenu.element[0].parentElement.style.zIndex = contextMenu.element[0].parentElement.style.zIndex + 1;
            return false;
        });
        $('#context-menu').unbind('click');
        $('#context-menu').bind('click', function (event) {
            var grid = $("#" + currentGridId).data("kendoGrid");
            if (grid === null) {
                grid = $(".k-grid").data("kendoGrid");
            }
            if (event.target.firstChild.classList[0] === "k-i-excel" ||
                event.target.firstChild.classList[0] === "k-i-pdf") return false;

            if (grid.dataSource.data().length > 0) {
                switch (event.target.firstChild.classList[0]) {
                    case 'lssExcelCurrent':
                        commonLssService.SetExportOptions(grid, "excel", false);
                        grid.saveAsExcel();
                        $("#context-menu").data("kendoContextMenu").close();
                        break;
                    case 'lssExcelAll':
                        if (grid.dataSource.total() > 10000) {
                            bootbox.dialog({
                                message: CommonLabels.LargedataMsg,
                                title: CommonLabels.Lss,
                                buttons: {
                                    Yes: {
                                        label: CommonLabels.Yes,
                                        callback: function () {
                                            kendo.ui.progress($("#" + currentGridId), true);
                                            commonLssService.SetExportOptions(grid, "excel", true);
                                            grid.saveAsExcel();
                                        }
                                    },
                                    No: {
                                        label: CommonLabels.No
                                    }
                                }
                            });
                        } else {
                            kendo.ui.progress($("#" + currentGridId), true);
                            commonLssService.SetExportOptions(grid, "excel", true);
                            grid.saveAsExcel();
                        }
                        $("#context-menu").data("kendoContextMenu").close();
                        break;
                    case 'lssPdfCurrent':
                        commonLssService.SetExportOptions(grid, "pdf", false);
                        grid.options["pdf"].forceProxy = false;
                        grid.options["pdf"].proxyURL = '';
                        var kGridFooter = $('.k-grid-footer');
                        if (typeof kGridFooter != 'undefined') {
                            kGridFooter.hide();
                            grid.saveAsPDF();
                            setTimeout(function () {
                                kGridFooter.show();
                            });
                        } else {
                            grid.saveAsPDF();
                        }
                        $("#context-menu").data("kendoContextMenu").close();
                        break;
                    case 'lssPdfAll':
                        if (grid.dataSource.total() < 10001) {
                            bootbox.dialog({
                                message: CommonLabels.LargedataMsg,
                                title: CommonLabels.Lss,
                                buttons: {
                                    Yes: {
                                        label: CommonLabels.Yes,
                                        callback: function () {
                                            commonLssService.SetExportOptions(grid, "pdf", true);
                                            grid.options["pdf"].forceProxy = true;
                                            grid.options["pdf"].proxyURL = commonExportFile;
                                            localStorageService.add("exportingPdf", "true");
                                            var kGridFooter = $('.k-grid-footer');
                                            if (typeof kGridFooter != 'undefined') {
                                                kGridFooter.hide();
                                                grid.saveAsPDF();
                                                kGridFooter.show();
                                                localStorageService.remove("exportingPdf");
                                                grid.trigger("dataBound");

                                            } else {
                                                localStorageService.remove("exportingPdf");
                                                grid.saveAsPDF();
                                            }
                                        }
                                    },
                                    No: {
                                        label: CommonLabels.No
                                    }
                                }
                            });
                        }
                        else {
                            bootbox.dialog({
                                message: CommonLabels.PdfDataExceed,
                                title: CommonLabels.Lss,
                                buttons: {
                                    Ok: {
                                        label: CommonLabels.Ok
                                    }
                                }
                            });
                        }
                        $("#context-menu").data("kendoContextMenu").close();
                        break;
                }
            }
            else {
                showLssNotification("", CommonLabels.NoDataMsg, 'warning');
            }
        });
    }

    commonLssService.SetExportOptions = function (grid, type, allPages) {
        grid.options[type].allPages = allPages;
        grid.options[type].fileName = gridNames[currentGridId] + (type === 'pdf' ? '.pdf' : '.xlsx');
    }

    //To be used for text to non label fields built in the controller code
    commonLssService.getFieldSettingsForCurrentScreen = function () {
        return fieldSettings;
    }

    commonLssService.getCurrentLabels = function () {
        return labelData;
    }

    commonLssService.getRequiredFieldsList = function () {
        return RequiredFieldList;
    }
    commonLssService.getAppSettingKeyValues = function (keyName) {
        var AppSettingValue = '';
        $.ajax({
            url: GetAppSettingValueAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                keyName: keyName
            },
            dataType: "json",
            async: false,
            success: function (result) {
                AppSettingValue = result;
            }
        });
        return AppSettingValue;
    };

    function requestCurrentFieldSettings() {
        requiredChecked = 0;
        requiredCounter = {};
        requiredCounter.all = 0;
        requiredCheckCallback = null;

        function templateLoaded(data) {
            requiredCounter = {};
            requiredCounter.all = 0;
            requiredChecked = 0;
            requiredCheckCallback = null;
            fieldSettingsRequestCanceler = null;
            fieldSettings = {};
            labelData = {};
            for (var i = 0; i < data.length; i++) {
                fieldSettings[data[i].ControlID] = data[i];
                labelData[data[i].ResourceKey] = data[i].ControlName;
            }
            labelData = Object.assign(GetScreenLocalizationLabels(), labelData);
            $rootScope.$broadcast("fieldSettingsLoaded", labelData, pageKey);
            processFieldSettings(fieldSettings);
        }

        function templateLoadError(data) {
            requiredCounter = {};
            requiredCounter.all = 0;
            requiredChecked = 0;
            requiredCheckCallback = null;
            fieldSettingsRequestCanceler = null;
            fieldSettings = {};
        }

        if (fieldSettingsRequestCanceler) {
            //fieldSettingsRequestCanceler.resolve();
            fieldSettingsRequestCanceler.abort();
            fieldSettingsRequestCanceler = null;
        }
        //Remove broadcast listeners for required checks
        for (var index in requiredListeners) {
            requiredListeners[index]();
        }
        requiredListeners.length = 0;
        const key = 'requestCurrentFieldSettings' + pageKey;
        var cache;

        if (pageKey !== 'MATN')
            cache = lssCache.get(key);

        if (cache)
            templateLoaded(cache);
        else {
            fieldSettingsRequestCanceler = $.ajax({
                url: getPageTemplateAPI,
                async: false,
                dataType: "json",
                cache: true,
                data: {
                    pageKey: pageKey,
                    intMatterStatusID: matterStatus,
                    MatterID: matterId,
                    locale: localStorageService.get(lsUsrPData).Locale
                }, success:
                    function (data) {
                      if (pageKey == 'MATN')
                        {
                            let filteredData = data.filter(item =>
                                item.ControlID === 'rd_Ebilling' ||
                                item.ControlID === 'rd_ManagedMatter' ||
                                item.ControlID === 'chk_budgeting' ||
                                item.ControlID === 'chk_planning' ||
                                item.ControlID === 'chk_staffing'                          
                            );

                            localStorageService.add("SelectCMPageTemplateSettings", filteredData);
                        }
                        
                        if (pageKey !== 'MATN')
                            lssCache.put(key, data);
                            templateLoaded(data);
                    },
                error: function (data) {
                    templateLoadError(data);
                }
            });
        }
    }

    function processFieldSettings(settings) {
        commonLssService.startTimer("FieldSettings");
        //var elementsNotFound = [];
        var htmlTemplates = $("[kendo-list-view]");
        var templates = [];
        for (var i = 0; i < htmlTemplates.length; i++) {
            var div = $('<div></div>');
            var listView = $(htmlTemplates[i]).data('kendoListView');
            if (!listView)
                continue;
            div.html(listView.options.template);
            templates.push({ template: listView, container: div, isListView: true, modified: false });
        }
        htmlTemplates = $("script[type='text/x-kendo-tmpl']");
        for (var i = 0; i < htmlTemplates.length; i++) {
            var div = $('<div></div>');
            div.html(htmlTemplates[i].innerHTML);
            templates.push({ template: htmlTemplates[i], container: div, isListView: false, modified: false })
        }
        for (controlId in settings) {
            try {
                //Optimization Changes for MATTER page. All messages which are not available on DOM, need not be checked on the DOM.
                if (pageKey === "MATN" && settings[controlId].ControlType === "MESSAGE") {
                    continue;
                }
                var fieldSetting = settings[controlId];
                var updateElement = function (element, related, isTemplate) {

                    //LSS-5112
                    var addClearableClass = function (e) {
                        if (e.prop("tagName") == "INPUT" && e.prop("type") == "text" &&
                            e.attr("kendo-numeric-text-box") == undefined &&
                            e.attr("kendo-combo-box") == undefined) {
                            e.addClass("clearable");
                        }
                    };


                    var controlName = fieldSetting.ControlName;
                    if (isTemplate)
                        controlName = controlName.replace(/#/g, '\\\\#');
                    switch (element.prop("tagName")) {
                        case "INPUT":
                        case "SELECT":
                        case "TEXTAREA":
                            switch (fieldSetting.StateCode) {
                                case "W":
                                    if (element.attr("disabled") != undefined)
                                        element.prop("disabled", false);
                                    if (element.prop("tagName") == "INPUT" && element.attr("kendo-numeric-text-box") != undefined)
                                        if (element.data("kendoNumericTextBox"))
                                            element.data("kendoNumericTextBox").wrapper.show();
                                        else
                                            element.attr('ng-show', 'true');
                                    if (element.prop("tagName") == "INPUT" && element.attr("kendo-combo-box") != undefined) {
                                        element.attr('k-on-data-bound', '')
                                    }
                                    element.show();
                                    element.attr('required', false);
                                    addClearableClass(element);//LSS-5112
                                    break;
                                case "R":
                                    element.prop("disabled", true);
                                    break;
                                case "H":
                                    if (element.prop("tagName") == "INPUT" && element.attr("kendo-numeric-text-box") != undefined)
                                        if (element.data("kendoNumericTextBox"))
                                            element.data("kendoNumericTextBox").wrapper.hide();
                                        else
                                            element.attr('ng-show', 'false');
                                    if (element.prop("tagName") == "INPUT" && element.attr("kendo-combo-box") != undefined) {
                                        element.attr('k-on-data-bound', 'hideComboBoxOnDataBound(kendoEvent)');
                                        element.attr('ng-hide', true);
                                    }
                                    if (element.prop("tagName") == "INPUT" && element.attr("kendo-date-picker") != undefined)
                                        if (element.data("kendoDatePicker"))
                                            element.data("kendoDatePicker").wrapper.hide();
                                        else
                                            element.attr('ng-show', 'false');
                                    element.hide();
                                    break;
                                case "Q":
                                    //element.attr('required', true);
                                    if (related);
                                    related.addClass('requiredFieldLabel');
                                    commonLssService.increaseRequiredCounter(fieldSetting.SubSection);
                                    var requiredField = fieldSetting;
                                    commonLssService.addRequiredFieldList(requiredField);
                                    requiredListeners.push($rootScope.$on("checkRequired", function (e, section) {
                                        //todo: find element again
                                        if (requiredField != null && requiredField.StateCode === "Q" && requiredField.PageKey == commonLssService.currentPageKey()) {
                                            if (section != null && requiredField.SubSection != section)
                                                return;
                                            var relatedRadio = $(element).parent().find('input:radio');
                                            var value = "";
                                            switch ($(element).prop("tagName")) {
                                                case "INPUT":
                                                case "TEXTAREA":
                                                    if (relatedRadio.length > 0) {
                                                        if ($("input:radio[name='" + element.attr('name') + "']:checked").length > 0)
                                                            value = "selected";
                                                        break;
                                                    }
                                                    value = $('#' + element.attr('id')).val();
                                                    break;
                                                case "SELECT":
                                                    value = $('#' + element.attr('id')).val() == '0' ? "" : $('#' + element.attr('id')).val();
                                                    break;
                                            }
                                            if (value === "") {
                                                element.addClass('requiredFieldMissing');
                                                commonLssService.addMissingRequiredField(requiredField);
                                            }
                                            else {
                                                element.removeClass('requiredFieldMissing');
                                            }
                                            commonLssService.requiredCheckDone(section);
                                        }
                                    }));
                                    addClearableClass(element); //LSS-5112
                                    break;
                            }
                            break;
                        default:
                            switch (fieldSetting.StateCode) {
                                case "H":
                                    element.hide();
                                    break;
                                case "Q":
                                    if (element.prop("tagName") !== "BUTTON")
                                        element.addClass('requiredFieldLabel');
                                    if (controlName != "")
                                        element.text(controlName);
                                    break;
                                default:
                                    if (element.prop("tagName") !== "UL" && controlName != "")
                                        element.text(controlName);
                                    break;
                            }
                            break;
                    }
                }
                try {
                    var elem = $('#' + controlId);
                    var related;
                    if (fieldSetting.RelatedControlID != null && fieldSetting.RelatedControlID != '')
                        try {
                             related = $('#' + fieldSetting.RelatedControlID);
                        } catch (e) {
                            continue;
                        }
                } catch (e) {
                    continue;
                }
                if (elem.length == 0) {
                    //var templates = $("[kendo-list-view]");
                    for (var i = 0; i < templates.length; i++) {
                        try {
                            elem = templates[i].container.find('#' + controlId);
                        } catch (e) {
                            continue;
                        }
                        if (elem.length == 0)
                            continue;
                        if (fieldSetting.RelatedControlID != null && fieldSetting.RelatedControlID != '')
                            try {
                                related = templates[i].container.find('#' + fieldSetting.RelatedControlID);
                            } catch (e) {
                                continue;
                            }
                        updateElement(elem, related, true);
                        templates[i].modified = true;
                        break;
                    }
                    //if (!found && pageKey === "MATN")
                    //{
                    //    elementsNotFound.push(fieldSetting.ControlID + ':' + fieldSetting.ControlName);
                    //}
                    continue;
                }
                updateElement(elem, related);
            } catch (e) {
                continue;
            }
        }
        for (var i = 0; i < templates.length; i++) {
            if (templates[i].modified) {
                if (templates[i].isListView)
                    templates[i].template.setOptions({ template: templates[i].container.html() });
                else
                    templates[i].template.innerHTML = templates[i].container.html();
            }
        }
        commonLssService.endTimer("FieldSettings");
        //LSS-5112: Adding clearable class for all textbox.
        $('input[type="text"]').each(function () {
            if (!($(this).attr('role') != undefined && $(this).attr('role') == 'combobox'))
                $(this).addClass("clearable");
        });

    }

    $rootScope.hideComboBoxOnDataBound = function (e) {
        e.sender.wrapper.hide();
    }

    commonLssService.loadFieldSettingsForPage = function (newPageKey) {
        matterId = "";
        matterStatus = "";
        //Performance Improvement: Added code to get MATTER_ID on page initial load and avoid calling GetPageTemplate twice.
        if (newPageKey === "MATN") {
            var url = decodeURIComponent($location.url());
            var Ids = url.substring(url.lastIndexOf('/') + 1).split(",");
            matterId = Ids[0];
            if (Ids.length >= 4) {
                matterStatus = Ids[3];
            }
        }

        if (pageKey !== newPageKey) {
            pageKey = newPageKey;
            requestCurrentFieldSettings();
        } else {
            $rootScope.$broadcast("fieldSettingsLoaded", labelData, pageKey);
            processFieldSettings(fieldSettings);
        }
    };

    commonLssService.updateFieldSettingsWithMatterInfo = function (newMatterId, newMatterStatusId) {
        if (matterId !== newMatterId || matterStatus != newMatterStatusId) {
            matterId = newMatterId;
            matterStatus = newMatterStatusId;
            requestCurrentFieldSettings();
        }
    };

    commonLssService.checkRequiredFields = function (settings) {
        requiredFieldsMissing = [];
        requiredChecked = 0;
        requiredCheckCallback = settings.callback;
        var counter = settings.subSection ? requiredCounter[settings.subSection] : requiredCounter.all;
        if (counter > 0)
            $rootScope.$broadcast("checkRequired", settings.subSection);
        else {
            requiredCheckCallback()
            requiredCheckCallback = null;
        }
    };

    commonLssService.addMissingRequiredField = function (fieldSettings) {
        requiredFieldsMissing.push(fieldSettings);
    };

    commonLssService.addRequiredFieldList = function (reqfield) {
        $.grep(RequiredFieldList, function (item, index) {
            if (item.ControlID == reqfield.ControlID) {
                RequiredFieldList.pop(reqfield);
            }
        });

        RequiredFieldList.push(reqfield);
    };

    commonLssService.requiredCheckDone = function (subSection) {
        requiredChecked++;
        var counter = subSection ? requiredCounter[subSection] : requiredCounter.all;
        if (requiredChecked == counter) {
            if (requiredFieldsMissing.length > 0) {
                var message = "Missing required fields:<br/>";
                for (var i = 0; i < requiredFieldsMissing.length; i++) {
                    message += fieldSettings[requiredFieldsMissing[i].RelatedControlID].ControlName + "<br/>";
                    $('#' + requiredFieldsMissing[i].ControlID).addClass('missingRequired');
                }
                $('#' + requiredFieldsMissing[0].ControlID).focus();
                bootbox.alert({
                    message: message,
                    title: "Validation Error"
                })
            }
            else {
                requiredCheckCallback();
                requiredCheckCallback = null;
            }
        }
    };

    commonLssService.currentPageKey = function () {
        return pageKey;
    };

    commonLssService.increaseRequiredCounter = function (subSection) {
        if (subSection) {
            if (!requiredCounter[subSection])
                requiredCounter[subSection] = 0;
            requiredCounter[subSection]++;
        }
        requiredCounter.all++;
    };

    commonLssService.getEmailFromAddress = function (localFromAddress) {
        if (localStorageService.get("userProfileData").ParentCoFromEmail == "" || localStorageService.get("userProfileData").ParentCoFromEmail == "undefined")
            return localFromAddress;
        else
            return localStorageService.get("userProfileData").ParentCoFromEmail;
    }

    //Start-Common Email Validation-- Added by Manika on 04 Jan 2019
    commonLssService.EmailValidation = function (ReportHeader, mailFrom, toMail, cCMail, BcCMail, SubjectMail) {
        var FromEmailAddress = $(mailFrom)[0].val;
        var FromEmailVal = commonLssService.getEmailFromAddress(FromEmailAddress);

        var validator = $(ReportHeader).kendoValidator({
            rules: {
                FromEmailRule: function (input) {
                    var isValid = true;
                    if (input.is("[id=" + $(mailFrom)[0].id + "]")) {
                        if (typeof FromEmailVal == null || FromEmailVal == "")
                            isValid = false;
                    }
                    return isValid;
                },

                FromEmailValidRule: function (input) {
                    var isValid = true;
                    if (input.is("[id=" + $(mailFrom)[0].id + "]")) {
                        if (FromEmailVal != "" && !commonLssService.isValidEmailAddress(FromEmailVal))
                            isValid = false;
                    }
                    return isValid;
                },
                ToEmailRule: function (input) {

                    var isValid = true;
                    var toemail = $(toMail).val();
                    if (input.is("[id=" + $(toMail)[0].id + "]")) {
                        if (typeof toemail == null || toemail == "")
                            isValid = false;
                    }
                    return isValid;
                },

                ToEmailValidRule: function (input) {

                    var isValid = true;
                    var ToEmailVal = $(toMail).val();
                    if (input.is("[id=" + $(toMail)[0].id + "]")) {
                        if (ToEmailVal != "" && !commonLssService.isValidEmailAddress(ToEmailVal))
                            isValid = false;
                    }
                    return isValid;
                },
                CcEmailValidRule: function (input) {

                    var isValid = true;
                    var CcEmailVal = $(cCMail).val();
                    if (input.is("[id=" + $(cCMail)[0].id + "]")) {
                        if (CcEmailVal != "" && !commonLssService.isValidEmailAddress(CcEmailVal))
                            isValid = false;
                    }
                    return isValid;
                },
                BcCMailValidRule: function (input) {

                    var isValid = true;
                    var BcCMailVal = $(BcCMail).val();
                    if (input.is("[id=" + $(BcCMail)[0].id + "]")) {
                        if (BcCMailVal != "" && !commonLssService.isValidEmailAddress(BcCMailVal))
                            isValid = false;
                    }
                    return isValid;
                },
                SubjectRule: function (input) {

                    var isValid = true;
                    var SubVal = $(SubjectMail).val();
                    if (input.is("[id=" + $(SubjectMail)[0].id + "]")) {
                        if (typeof SubVal == null || SubVal == "")
                            isValid = false;
                    }
                    return isValid;
                }
            },
            messages: {
                FromEmailRule: CommonLabels.lblFromEmail,//"From Email Address is required.",
                FromEmailValidRule: CommonLabels.lblFromEmailValid,//"From Email Address is not valid.",
                ToEmailRule: CommonLabels.lblToRule,//"To Email Address is required.",
                ToEmailValidRule: CommonLabels.lblToEmailValid,//"To Email Address is not valid.",
                SubjectRule: CommonLabels.lblSubject,//"Subject is required.",
                CcEmailValidRule: CommonLabels.lblCcEmailValid,//"CC Email Address is not valid.",
                BcCMailValidRule: CommonLabels.lblBcCMailValid//"BCC Email Address is not valid.",
            }


        }).data("kendoValidator");

        return validator;

    }

    commonLssService.isValidEmailAddress = function (emailAddress) {
        var rc = true;
        var emailAddrArray = emailAddress.split(new RegExp("[,;]"));
        var len_emailAddr = emailAddrArray.length;
        for (var ij = 0; ij < len_emailAddr; ij++) {
            if (emailAddrArray[ij] !== "") {
                if (commonLssService.isValidEmailAddress1(emailAddrArray[ij]) === false) {
                    rc = false;
                }
            }
        }
        return rc;
    }

    commonLssService.isValidEmailAddress1 = function (emailPart) {

        var re = /^.+@[a-zA-Z0-9_-]+.+(\.\w+)+$/;
        var count = 0;
        var cntReg = 0;
        if (re.test(emailPart.replace(/^\s+|\s+$/g, "")) == true) {
            for (cntReg = 0; cntReg < emailPart.length; cntReg++) {
                if (emailPart.charAt(cntReg) === '@')
                    count = count + 1;
                if (count > 1)
                    break;
            }
            if (count > 1) return false;
            else return true;
        }
        else
            return false;
    }


    commonLssService.IsmUrlEncode = function (URL) {
        if (IsEncodeingOfAPIurl == true)
            return encodeURIComponent(URL);

        return URL;
    }


    //*********************** ADDRESS VERIFICATION SERVICE - START *********************************

    commonLssService.IsAddressVerificationEnabled = function () {
        var IsAddressVerificationEnabled = false;
        $.ajax({
            url: getAddressVerifyConfigurationAPI,
            async: false,
            dataType: "json",
            data: {
                Envid: localStorageService.get("userProfileData").EnvId
            },
            success: function (data) {
                if (data !== undefined && data !== null && data !== '' && data.length > 0)
                    IsAddressVerificationEnabled = true;
                else
                    IsAddressVerificationEnabled = false;

                return IsAddressVerificationEnabled;
            },
            error: function (data) {
                return false;
            }
        });
        return IsAddressVerificationEnabled;
    }

    function prepareVerifyAddressUrl(addressVerificationConfig, requestAddrObj) {
        var licenseKey = addressVerificationConfig.APILicenseKey;
        requestAddrObj.CustomerId = encodeURIComponent(licenseKey);
        requestAddrObj.ResultFormat = addressVerificationConfig.APIResponseType;

        var baseUrl = addressVerificationConfig.APIBaseUrl;
        var fullUrl = '';

        if (requestAddrObj !== undefined && requestAddrObj !== null) {
            fullUrl = '?t=' + (requestAddrObj.hasOwnProperty('TransactionId') ? requestAddrObj.TransactionId : '');
            fullUrl += '&id=' + (requestAddrObj.hasOwnProperty('CustomerId') ? requestAddrObj.CustomerId : '');
            fullUrl += '&a1=' + (requestAddrObj.hasOwnProperty('AddressLine1') ? requestAddrObj.AddressLine1 : '');
            fullUrl += '&a2=' + (requestAddrObj.hasOwnProperty('AddressLine2') ? requestAddrObj.AddressLine2 : '');
            fullUrl += '&a3=' + (requestAddrObj.hasOwnProperty('AddressLine3') ? requestAddrObj.AddressLine3 : '');
            fullUrl += '&a4=' + (requestAddrObj.hasOwnProperty('AddressLine4') ? requestAddrObj.AddressLine4 : '');
            fullUrl += '&loc=' + (requestAddrObj.hasOwnProperty('LocalityCity') ? requestAddrObj.LocalityCity : '');
            fullUrl += '&postal=' + (requestAddrObj.hasOwnProperty('PostalCode') ? requestAddrObj.PostalCode : '');
            fullUrl += '&admarea=' + (requestAddrObj.hasOwnProperty('State') ? requestAddrObj.State : '');
            if (requestAddrObj.hasOwnProperty('Country') && requestAddrObj.Country != undefined && requestAddrObj.Country != "" && requestAddrObj.Country != null) {
                requestAddrObj.Country = requestAddrObj.Country.trim();
            }
            fullUrl += '&ctry=' + (requestAddrObj.hasOwnProperty('Country') ? requestAddrObj.Country : '');
            fullUrl += '&format=' + (requestAddrObj.hasOwnProperty('ResultFormat') ? requestAddrObj.ResultFormat : '');
        }
        fullUrl = baseUrl + fullUrl;
        return fullUrl;
    }

    function getDescription(resultCodes, statusCode, msgType, msgDescType) {
        var msgDesc = '';
        angular.forEach(resultCodes, function (item) {
            if (item.ResultCode === statusCode) {
                if (msgType === 'CUSTOM' && msgDescType === 'SHORTMSG')
                    msgDesc = item.CustomShortDesc;
                else if (msgType === 'CUSTOM' && msgDescType === 'LONGMSG')
                    msgDesc = item.CustomLongDesc;
                else if (msgType === 'ORIGINAL' && msgDescType === 'SHORTMSG')
                    msgDesc = item.OriginalShortDesc;
                else if (msgType === 'ORIGINAL' && msgDescType === 'LONGMSG')
                    msgDesc = item.OriginalLongDesc;
                else
                    msgDesc = '';

                return msgDesc;
            }
        });
        return msgDesc;
    }

    function getStatusMessage(statusCode, resultCodes, showCustomMessages) {
        var statusMessages = [];
        var statusMessage = {
            StatusCode: '',
            StatusShortMessage: '',
            StatusLongMessage: ''
        };

        if (statusCode.trim() !== '') {
            statusCode.trim().split(/\s*,\s*/).forEach(function (_statuscd) {
                statusMessage.StatusCode = _statuscd;

                if (showCustomMessages) {
                    //statusMessage.StatusShortMessage = resultCodes[resultCodes.findIndex(x => x.ResultCode == _statuscd)].CustomShortDesc;
                    //statusMessage.StatusLongMessage = resultCodes[resultCodes.findIndex(x => x.ResultCode == _statuscd)].CustomLongDesc;
                    statusMessage.StatusShortMessage = getDescription(resultCodes, _statuscd, 'CUSTOM', 'SHORTMSG');
                    statusMessage.StatusLongMessage = getDescription(resultCodes, _statuscd, 'CUSTOM', 'LONGMSG');
                }
                else {
                    //statusMessage.StatusShortMessage = resultCodes[resultCodes.findIndex(x => x.ResultCode == _statuscd)].OriginalShortDesc;
                    //statusMessage.StatusLongMessage = resultCodes[resultCodes.findIndex(x => x.ResultCode == _statuscd)].OriginalLongDesc;
                    statusMessage.StatusShortMessage = getDescription(resultCodes, _statuscd, 'ORIGINAL', 'SHORTMSG');
                    statusMessage.StatusLongMessage = getDescription(resultCodes, _statuscd, 'ORIGINAL', 'LONGMSG');
                }

                statusMessages.push(statusMessage);
                statusMessage = {};
            });
        }
        return statusMessages;
    }

    function prepareToolTipMessage(recordStatusMessage) {
        var resultMsg = 'Status message:' + '\n';
        angular.forEach(recordStatusMessage, function (item) {
            //resultMsg = resultMsg + item.StatusCode + ' - ' + item.StatusLongMessage + '\n';
            resultMsg = resultMsg + ' - ' + item.StatusLongMessage + '\n';
        });

        return resultMsg;
    }

    function getAPIProviderResultCode(apiProviderId) {
        var _APIProviderResultCode;
        _APIProviderResultCode = localStorageService.get("APIProviderResultCode");
        if (_APIProviderResultCode !== undefined && _APIProviderResultCode !== null)
            return _APIProviderResultCode;
        else {
            $.ajax({
                url: getProviderResultCodeAPI,
                async: false,
                dataType: "json",
                data: {
                    Envid: localStorageService.get("userProfileData").EnvId,
                    APIProviderId: apiProviderId
                },
                success: function (data) {
                    if (data !== undefined && data !== null && data !== '') {
                        _APIProviderResultCode = data;
                        localStorageService.add("APIProviderResultCode", _APIProviderResultCode);
                    }

                    return _APIProviderResultCode;
                },
                error: function (data) {

                }
            });
        }
    }

    function logAddressVerificationRequest(logRequestObj) {
        $.ajax({
            url: logAddressVerifyRequestAPI,
            async: true,
            dataType: "json",
            data: {
                Envid: localStorageService.get("userProfileData").EnvId,
                AddressVerifyConfigId: logRequestObj.AddressVerifyConfigId,
                TransactionId: logRequestObj.TransactionId,
                empId: localStorageService.get("userProfileData").EmployeeId,
                StatusCode: (logRequestObj.StatusCode === '' ? 'SUCCESS' : logRequestObj.StatusCode)
            },
            success: function (data) {
                console.log('address verification request logged.');
            },
            error: function (data) {

            }
        });
    }


    commonLssService.DownloadReport = function (ReportContentHTML) {
        ReportContentHTML = ReportContentHTML.replace('left:40px;WIDTH:98%;', 'left:40px;WIDTH:90%;');
        var key = CryptoJS.enc.Utf8.parse(reportKeys);
        var iv = CryptoJS.enc.Utf8.parse(reportKeys);

        var htmlString = JSON.stringify({
            htmlString: CryptoJS.AES.encrypt(CryptoJS.enc.Utf8.parse(ReportContentHTML), key,
                {
                    keySize: 128 / 8,
                    iv: iv,
                    mode: CryptoJS.mode.CBC,
                    padding: CryptoJS.pad.Pkcs7
                }).toString()
        });
        $.ajax({
            type: 'POST',
            url: getConvertHtmlToPdfAPI,
            data: htmlString,
            contentType: 'application/json; charset=utf-8',
            dataType: 'json',
            async: true,
            success: function (data, textStatus, xhr) {
                //$scope.dataPDF = data;
                var octetStreamMime = 'application/octet-stream';
                var success = false;
                var filename = 'PreviewInvoiceReport.pdf' //info[0] || 'download.bin';
                var contentType = 'application/pdf'; // info[1] || octetStreamMime;
                try {
                    console.log(filename);
                    // Try using msSaveBlob if supported
                    console.log("Trying saveBlob method ...");
                    var blob = b64toBlob(data.PdfReport, "application/pdf", 512);
                    if (navigator.msSaveBlob)
                        navigator.msSaveBlob(blob, filename);
                    else {
                        // Try using other saveBlob implementations, if available
                        var saveBlob = navigator.webkitSaveBlob || navigator.mozSaveBlob || navigator.saveBlob;
                        if (saveBlob === undefined) throw "Not supported";
                        saveBlob(blob, filename);
                    }
                    console.log("saveBlob succeeded");
                    success = true;
                } catch (ex) {
                    console.log("saveBlob method failed with the following exception:");
                    console.log(ex);
                }

                if (!success) {
                    // Get the blob url creator
                    var urlCreator = window.URL || window.webkitURL || window.mozURL || window.msURL;
                    if (urlCreator) {
                        // Try to use a download link
                        var link = document.createElement('a');
                        if ('download' in link) {
                            try {
                                console.log("Trying download link method with simulated click ...");
                                var header;
                                if (newWindow != null) {
                                    header = document.createElement('header');
                                    header.appendChild(document.createTextNode('Loading Preview Invoice Report... Invoice No: ' + InvoiceId + ''));
                                    newWindow.document.body.appendChild(header);
                                }
                                var iframe = document.createElement('iframe');
                                var file = b64toBlob(data.PdfReport, "application/pdf", 512);
                                var fileUrl = URL.createObjectURL(file);
                                iframe.src = fileUrl;
                                iframe.width = '100%';
                                iframe.height = '100%';
                                iframe.style.border = 'none';
                                if (newWindow != null) {
                                    newWindow.document.body.appendChild(iframe);
                                    newWindow.document.body.removeChild(header);
                                    newWindow.document.body.style.margin = 0;
                                }
                                success = true;
                            } catch (ex) {
                                console.log("Download link method with simulated click failed with the following exception:");
                                console.log(ex);
                            }
                        }

                        if (!success) {
                            try {
                                //console.log("Trying download link method with window.location ...");
                                //var blob = b64toBlob(data.PdfReport, "application/pdf", 512);
                                var iframe = document.createElement('iframe');
                                var file = b64toBlob(data.PdfReport, "application/pdf", 512);
                                var fileUrl = URL.createObjectURL(file);
                                iframe.src = fileUrl;
                                iframe.width = '100%';
                                iframe.height = '100%';
                                iframe.style.border = 'none';
                                if (newWindow != null) {
                                    newWindow.document.body.appendChild(iframe);
                                    newWindow.document.body.removeChild($scope.header);
                                    newWindow.document.body.style.margin = 0;
                                }
                                console.log("Download link method with window.location succeeded");
                                success = true;
                            } catch (ex) {
                                console.log("Download link method with window.location failed with the following exception:");
                                console.log(ex);
                            }
                        }

                    }
                }
                if (!success) {
                    console.log("No methods worked for saving the arraybuffer, using last resort window.open");
                    window.open(httpPath, '_blank', '');
                }
            },
            error: function (data, textStatus, xhr) {
                kendo.ui.progress($(document.body), false);
            }
        });
    }

    commonLssService.verifyAddress = function (requestAddrObj) {
        var responseJSONData = {
            TransactionId: '',
            StatusCode: '',
            StatusMessage: [],
            TotalRecords: '',
            Records: []
        };
        var recordData = {
            RecordId: '',
            RecordStatusCode: '',
            RecordStatusMessage: [],
            RecordStatusToolTip: '',
            FormattedAddress: '',
            AddressLine1: '',
            AddressLine2: '',
            AddressLine3: '',
            AddressLine4: '',
            LocalityCity: '',
            PostalCode: '',
            StateCode: '',
            CountryName: '',
            CountryCodeTwoChars: '',
            CountryCodeThreeChars: ''
        };

        var _AddressVerificationConfig;
        var _showCustomMessages = false;
        var _ResultCodes;

        $.ajax({
            url: getAddressVerifyConfigurationAPI,
            async: false,
            dataType: "json",
            data: {
                Envid: localStorageService.get("userProfileData").EnvId
            },
            success: function (data) {
                if (data !== undefined && data !== null && data !== '') {
                    _AddressVerificationConfig = data;
                }
            },
            error: function (data) {

            }
        });

        //setTimeout(function () {

        //IF verification is not enabled
        if (_AddressVerificationConfig === undefined || _AddressVerificationConfig === null || _AddressVerificationConfig.length === 0) {
            responseJSONData.StatusCode = 'DISABLED';
            responseJSONData.StatusMessage.push({ StatusLongMessage: 'Address verification service not enabled. Please contact system administrator.' });
            return responseJSONData;
        }

        //}, 2000);
        if (requestAddrObj.AddressLine1.trim() === '' && requestAddrObj.LocalityCity.trim() === '' && requestAddrObj.PostalCode.trim() === '') {
            responseJSONData.StatusCode = 'INVALID_INPUT';
            responseJSONData.StatusMessage.push({ StatusLongMessage: 'Invalid address input for Address Verification service.' });
            return responseJSONData;
        }

        var verifyAddressUrl = prepareVerifyAddressUrl(_AddressVerificationConfig[0], requestAddrObj);
        _ResultCodes = getAPIProviderResultCode(_AddressVerificationConfig[0].APIProviderId);

        _showCustomMessages = _AddressVerificationConfig[0].ShowCustomResultDesc;

        try {
            var xhttp = new XMLHttpRequest();
            xhttp.open("GET", verifyAddressUrl, false);
            xhttp.send();
            //console.log(verifyAddressUrl);
            var data = JSON.parse(xhttp.responseText);
            if (data !== undefined && data !== null && data !== '') {
                responseJSONData.TransactionId = data.TransmissionReference;
                responseJSONData.StatusCode = data.TransmissionResults;
                responseJSONData.StatusMessage = getStatusMessage(responseJSONData.StatusCode, _ResultCodes, _showCustomMessages);
                responseJSONData.TotalRecords = data.TotalRecords;

                if ((data.Records !== null && data.Records !== undefined) && data.Records.length > 0) {
                    if (data.Records[0].FormattedAddress.trim() === '') {
                        responseJSONData.StatusCode = 'NODATA';
                        responseJSONData.StatusMessage.push({ StatusLongMessage: 'No address suggestions available.' });
                        return responseJSONData;
                    }
                    //loop through response records
                    angular.forEach(data.Records, function (item) {
                        recordData.RecordId = item.RecordID;
                        recordData.RecordStatusCode = item.Results;
                        recordData.RecordStatusMessage = getStatusMessage(item.Results, _ResultCodes, _showCustomMessages);
                        recordData.RecordStatusToolTip = prepareToolTipMessage(recordData.RecordStatusMessage);
                        recordData.FormattedAddress = item.FormattedAddress;
                        recordData.AddressLine1 = item.AddressLine1;
                        recordData.AddressLine2 = item.AddressLine2;
                        recordData.AddressLine3 = item.AddressLine3;
                        recordData.AddressLine4 = item.AddressLine4;
                        recordData.LocalityCity = item.Locality;
                        recordData.PostalCode = item.PostalCode;
                        recordData.StateCode = item.AdministrativeArea;
                        recordData.CountryName = item.CountryName;
                        recordData.CountryCodeTwoChars = item.CountryISO3166_1_Alpha2;
                        recordData.CountryCodeThreeChars = item.CountryISO3166_1_Alpha3;
                        recordData.Country = requestAddrObj.Country;
                        recordData.AddressVerifiedByMelissa = 'Y';
                        responseJSONData.Records.push(recordData);
                        recordData = {};
                    });
                }

                //IF logging is enabled
                if (_AddressVerificationConfig[0].IsLogEnabled === true) {
                    var logRequestObj = {};
                    logRequestObj.AddressVerifyConfigId = _AddressVerificationConfig[0].AddressVerifyConfigId;
                    logRequestObj.TransactionId = data.TransmissionReference;
                    logRequestObj.StatusCode = data.TransmissionResults;
                    logAddressVerificationRequest(logRequestObj);
                }
            }
            else {
                responseJSONData.StatusCode = 'NODATA';
                responseJSONData.StatusMessage.push({ StatusLongMessage: 'No address suggestions available.' });
            }
        }
        catch (err) {
            if (data !== undefined && data !== null && data !== '') {
                responseJSONData.StatusCode = data.TransmissionResults;
                responseJSONData.StatusMessage = getStatusMessage(responseJSONData.StatusCode, _ResultCodes, _showCustomMessages);
                return responseJSONData;
            }
            else {
                responseJSONData.StatusCode = 'ERROR';
                responseJSONData.StatusMessage.push({ StatusLongMessage: 'Unexpected error occurred in Address Verification service. Please contact system administrator.' });
                return responseJSONData;
            }
        }

        return responseJSONData;
    };

    //Start -- Melissa address auto complete added by Manika
    function prepareMelissaAddressUrl(addressVerificationConfig, requestAddrObj) {

        var licenseKey = addressVerificationConfig.APILicenseKey;
        requestAddrObj.CustomerId = encodeURIComponent(licenseKey);
        requestAddrObj.ResultFormat = addressVerificationConfig.APIResponseType;
        requestAddrObj.maxrecords = 10;
        var baseUrl = addressVerificationConfig.APIBaseUrl;
        var fullUrl = '';

        if (requestAddrObj !== undefined && requestAddrObj !== null) {
            fullUrl = '?format=' + (requestAddrObj.hasOwnProperty('ResultFormat') ? requestAddrObj.ResultFormat : '');
            fullUrl += '&id=' + (requestAddrObj.hasOwnProperty('CustomerId') ? requestAddrObj.CustomerId : '');
            fullUrl += '&ff=' + (requestAddrObj.hasOwnProperty('ff') ? requestAddrObj.ff : '');
            fullUrl += '&country=' + (requestAddrObj.hasOwnProperty('Country') ? requestAddrObj.Country : '');
            fullUrl += '&maxrecords=' + (requestAddrObj.hasOwnProperty('maxrecords') ? requestAddrObj.maxrecords : '');
        }
        fullUrl = baseUrl + fullUrl;
        return fullUrl;
    }

    commonLssService.getAddressVerificationConfig = function () {
        var _AddressVerificationConfig;
        $.ajax({
            url: getAddressVerifyConfigurationAPI,
            async: false,
            dataType: "json",
            data: {
                Envid: localStorageService.get("userProfileData").EnvId
            },
            success: function (data) {
                if (data !== undefined && data !== null && data !== '') {
                    _AddressVerificationConfig = data;
                }
            },
            error: function (data) {

            }
        });
        return _AddressVerificationConfig;
    }
    commonLssService.melissaAddressFreeForm = function (requestAddrObj) {

        var responseJSONData = {
            TransactionId: '',
            StatusCode: '',
            StatusMessage: [],
            TotalRecords: '',
            Records: []
        };
        var recordData = {};

        var _showCustomMessages = false;
        var _ResultCodes;
        var _AddressVerificationConfig;

        _AddressVerificationConfig = commonLssService.getAddressVerificationConfig();

        if (requestAddrObj.ff == undefined && requestAddrObj.ff === '') {
            responseJSONData.StatusCode = 'INVALID_INPUT';
            responseJSONData.StatusMessage.push({ StatusLongMessage: 'Invalid address input for Address Verification service.' });
            return responseJSONData;
        }

        var verifyAddressUrl = prepareMelissaAddressUrl(_AddressVerificationConfig[1], requestAddrObj);
        _ResultCodes = getAPIProviderResultCode(_AddressVerificationConfig[1].APIProviderId);

        _showCustomMessages = _AddressVerificationConfig[1].ShowCustomResultDesc;

        try {
            var xhttp = new XMLHttpRequest();
            xhttp.open("GET", verifyAddressUrl, false);
            xhttp.send();

            var data = JSON.parse(xhttp.responseText);
            if (data !== undefined && data !== null && data !== '') {

                if ((data.d.Results !== null && data.d.Results !== undefined) && data.d.Results.length > 0) {

                    //loop through response records
                    angular.forEach(data.d.Results, function (item) {
                        recordData.FormattedAddress = item.Address.Address;
                        recordData.AddressLine1 = item.Address.Address1;
                        recordData.AddressLine2 = item.Address.Address2;
                        recordData.AddressLine3 = item.Address.Address3;
                        recordData.AddressLine4 = item.Address.Address4;
                        recordData.LocalityCity = item.Address.Locality;
                        recordData.PostalCode = item.Address.PostalCode;
                        recordData.StateCode = item.Address.AdministrativeArea;
                        recordData.CountryName = item.Address.CountryName;
                        recordData.CountryCodeTwoChars = item.Address.ISO3166_2;
                        recordData.CountryCodeThreeChars = item.Address.ISO3166_3;
                        recordData.Country = requestAddrObj.Country;
                        recordData.AddressVerifiedByMelissa = 'Y';
                        responseJSONData.Records.push(recordData);
                        recordData = {};
                    });
                }

                //IF logging is enabled
                if (_AddressVerificationConfig[1].IsLogEnabled === true) {
                    var logRequestObj = {};
                    logRequestObj.AddressVerifyConfigId = _AddressVerificationConfig[1].AddressVerifyConfigId;
                    logRequestObj.TransactionId = data.TransmissionReference;
                    logRequestObj.StatusCode = data.TransmissionResults;

                    logAddressVerificationRequest(logRequestObj);
                }
            }
        }
        catch (err) {
            return responseJSONData;
        }

        return responseJSONData;
    };
    var addressKendoAutoComplete = null;
    commonLssService.MelissaAutoComplete = function (controlObj, addressList) {
        var isAddressServiceEnabled = commonLssService.IsAddressVerificationEnabled();
        (isAddressServiceEnabled === true) ? $('.addr-validate').show() : $('.addr-validate').hide();
        $rootScope.ExistingAddressList = addressList;
        var addressDataSource = new kendo.data.DataSource({
            serverFiltering: true,
            transport: {
                read: function (options) {

                    var requestAddrObj = {};
                    requestAddrObj.TransactionId = localStorageService.get("userProfileData").EmployeeId;
                    var countryName = controlObj.Country.text();
                    if (countryName == null || countryName == "" || countryName == undefined) {
                        countryName = 'United States';
                    }
                    requestAddrObj.Country = countryName;
                    requestAddrObj.ff = controlObj.Address1.val();
                    var xyz = commonLssService.melissaAddressFreeForm(requestAddrObj)
                    options.success(xyz.Records);
                    //options.success(addressList);
                }
            }
        });

        controlObj.Address1.kendoAutoComplete({
            dataSource: addressList,//addressDataSource,
            dataTextField: "FormattedAddress",
            filter: "contains",
            minLength: 5,
            placeholder: "Enter atleast 5 characters to get address list.",
            select: function (e) {

                var addressLine = e.dataItem;
                if (addressLine.AddressVerifiedByMelissa == 'Y') {
                    commonLssService.setAddressVerifySuggestion(controlObj, addressLine, addressList);
                    controlObj.AddressVerifiedByMelissa.val('Y');
                }
                else {
                    commonLssService.verifyMelissaAddress(controlObj, addressLine);
                    controlObj.AddressVerifiedByMelissa.val('N');
                    $rootScope.$apply();
                }
            },
            footerTemplate: '<button id="btnMoreAddress" class="moreAddressFromMelissa' + controlObj.pageName + '">More..</button>',
            change: function () {

            }
        }).data("kendoAutoComplete");

        //Apply css on kendo auto complete list
        $(controlObj.Address1.selector + '-list').css('text-transform', 'capitalize');


        $('.k-popup> .k-footer').on('click', 'button.moreAddressFromMelissa' + controlObj.pageName + '', function () {

            //$("#btnMoreAddress").hide();
            addressKendoAutoComplete = controlObj.Address1.data("kendoAutoComplete");
            addressKendoAutoComplete.setDataSource(addressDataSource);
            addressKendoAutoComplete.dataSource.read();

        });

        $("" + controlObj.Address1Class + "> .k-autocomplete> .k-clear-value").click(function () {
            controlObj.Address1.val("").change();
            controlObj.Address2.val("").change();
            controlObj.Address3.val("").change();
            controlObj.City.val("").change();
            controlObj.PostalCode.val("").change();
            controlObj.Country.value("");
            controlObj.Country.trigger("change");
            setTimeout(function () {
                controlObj.State.value("");
                controlObj.State.trigger("change");
            }, 1500);

            commonLssService.GetAddressData(controlObj.pageName, controlObj);
        });
    }

    commonLssService.verifyMelissaAddress = function (controlObj, addressLine) {

        requestAddrObj = {};
        requestAddrObj.TransactionId = localStorageService.get("userProfileData").EmployeeId;
        requestAddrObj.AddressLine1 = addressLine.AddressLine1;
        requestAddrObj.AddressLine2 = addressLine.AddressLine2;
        requestAddrObj.AddressLine3 = addressLine.AddressLine3;
        requestAddrObj.LocalityCity = addressLine.LocalityCity;
        requestAddrObj.PostalCode = addressLine.PostalCode;
        requestAddrObj.State = addressLine.StateCode;
        requestAddrObj.Country = addressLine.Country;
        $rootScope.responseAddress = commonLssService.verifyAddress(requestAddrObj);

        $rootScope.GivenFormattedAddressModel = addressLine;

        if ($rootScope.responseAddress !== null && $rootScope.responseAddress !== undefined) {
            if (($rootScope.responseAddress.StatusCode === 'DISABLED' || $rootScope.responseAddress.StatusCode === 'NODATA' || $rootScope.responseAddress.StatusCode === 'INVALID_INPUT') && $rootScope.responseAddress.StatusMessage.length > 0) {
                showLssNotification('', $rootScope.responseAddress.StatusMessage[0].StatusLongMessage, 'warning');
            }
            else {
                if ($rootScope.responseAddress.Records !== null && $rootScope.responseAddress.Records.length > 0) {
                    //controlObj.addressDialog.data("kendoDialog").close();
                    controlObj.addressDialog.show();
                    controlObj.addressDialog.kendoDialog({
                        width: "50%",
                        title: "Address Verification",//$scope.Labels.LSS,
                        closable: true,
                        visible: false,
                        modal: true
                    });
                    controlObj.addressDialog.data("kendoDialog").open();
                }
                else {
                    showLssNotification('', commonLssService.responseAddress.StatusMessage[0].StatusLongMessage, 'warning');
                }
            }
        }
        else {
            //showLssMessage($scope.Labels.LSS, 'Unexpected error in Address Verification service.');
        }
    }

    CloseAddressDialog = function () {
        addressDialog.data("kendoDialog").close();
    }
    commonLssService.setAddressVerifySuggestion = function (controlObj, addressLine, ExistingAddressList) {
        kendo.ui.progress(controlObj.pageId, true);
        controlObj.Country.select(function (dataItem) {
            return dataItem.Country.trim() === addressLine.Country.trim();
        });
        controlObj.Country.trigger("change");
        setTimeout(function () {
            controlObj.State.select(function (dataItem) {
                return dataItem.StateCd === addressLine.StateCode;
            });
            controlObj.State.trigger("change");
            controlObj.Address1.val(addressLine.AddressLine1);

            var originalAddress = "";
            originalAddress = addressLine.AddressLine1;

            if (controlObj.Country.value() != 'USA') {
                controlObj.Address2.val(addressLine.AddressLine2).change();
                controlObj.Address3.val(addressLine.AddressLine3).change();
                originalAddress += addressLine.AddressLine2 + addressLine.AddressLine3 + addressLine.LocalityCity + controlObj.State.value() + addressLine.Country + addressLine.PostalCode;
            }
            else {
                controlObj.Address2.val("").change();
                controlObj.Address3.val("").change();
                originalAddress += addressLine.LocalityCity + controlObj.State.value() + addressLine.Country + addressLine.PostalCode;
            }
            controlObj.City.val(addressLine.LocalityCity).change();
            controlObj.PostalCode.val(addressLine.PostalCode).change();
            controlObj.MelissaOriginalAddress.val(originalAddress.replace(/\s/g, ''));
            commonLssService.UpdateMelissaAddressStatus(addressLine, controlObj);
            if (addressLine.AddressVerifiedByMelissa == 'Y') {
                controlObj.AddressVerifiedByMelissa.val('Y');
            }
            else {
                controlObj.AddressVerifiedByMelissa.val('N');
            }

            kendo.ui.progress(controlObj.pageId, false);
        }, 4000);


        //debugger
        addressKendoAutoComplete = controlObj.Address1.data("kendoAutoComplete");
        addressKendoAutoComplete.setDataSource(ExistingAddressList);
        addressKendoAutoComplete.dataSource.read();

    }


    commonLssService.UpdateMelissaAddressStatus = function (addressLine, controlObj) {

        var addr1 = "", addr2 = "", addr3 = "", city = "", state_cd = "", country = "", postal_cd = "";
        if (addressLine.AddressLine1 != undefined && addressLine.AddressLine1 != null && addressLine.AddressLine1 != "") {
            addr1 = addressLine.AddressLine1.trim();
        }
        if (addressLine.AddressLine2 != undefined && addressLine.AddressLine2 != null && addressLine.AddressLine2 != "" && addressLine.CountryCodeThreeChars != 'USA') {
            addr2 = addressLine.AddressLine2.trim();
        }
        if (addressLine.AddressLine3 != undefined && addressLine.AddressLine3 != null && addressLine.AddressLine3 != "" && addressLine.CountryCodeThreeChars != 'USA') {
            addr3 = addressLine.AddressLine3.trim();
        }
        if (addressLine.LocalityCity != undefined && addressLine.LocalityCity != null && addressLine.LocalityCity != "") {
            city = addressLine.LocalityCity.trim();
        }
        if (addressLine.StateCode != undefined && addressLine.StateCode != null && addressLine.StateCode != "") {
            state_cd = addressLine.StateCode.trim();
        }
        if (addressLine.Country != undefined && addressLine.Country != null && addressLine.Country != "") {
            country = addressLine.Country.trim();
        }
        if (addressLine.PostalCode != undefined && addressLine.PostalCode != null && addressLine.PostalCode != "") {
            postal_cd = addressLine.PostalCode.trim();
        }

        $.ajax({
            url: updateMelissaAddressStatus,
            async: false,
            dataType: "json",
            data: {
                envID: localStorageService.get("userProfileData").EnvId,
                Page_Name: controlObj.pageName,
                Address1: addr1,
                Address2: addr2,
                Address3: addr3,
                City: city,
                State_Cd: state_cd,
                Country: country,
                Postal_Cd: postal_cd
            },
            success: function () {

                //commonLssService.GetAddressData(controlObj.pageName, controlObj);
            },
            error: function (data) {

            }
        });
    }

    commonLssService.GetAddressData = function (page_Name, controlObj) {
        $.ajax({
            url: getAllCompaniesAddress,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                page_Name: page_Name
            },
            dataType: "json",
            success: function (result) {
                addressKendoAutoComplete = controlObj.Address1.data("kendoAutoComplete");
                addressKendoAutoComplete.setDataSource(result);
                addressKendoAutoComplete.dataSource.read();
            },
            error: function (result) {
            }
        });
    }
    $rootScope.SelectGivenAddress = function (addressLine, controlObj, ExistingAddressList) {

        commonLssService.setAddressVerifySuggestion(controlObj, addressLine, ExistingAddressList);
        controlObj.addressDialog.data("kendoDialog").close();
    }
    $rootScope.SelectMelissaAddress = function (addressLine, controlObj, ExistingAddressList) {
        controlObj.AddressVerifiedByMelissa.val('Y');
        commonLssService.setAddressVerifySuggestion(controlObj, addressLine, ExistingAddressList);
        controlObj.addressDialog.data("kendoDialog").close();
    }
    //End -- Melissa address auto complete added by Manika
    //*********************** ADDRESS VERIFICATION SERVICE - END *********************************

    commonLssService.RedirectToLocationAndEmitEvent = function (url, name, key, link, id) {
        $rootScope.$broadcast('quickAccesBarUpdateEvent', {
            link: link,
            detail: {
                name: name,
                url: returnFullUrl(url),
                key: key,
                id: link + '-' + id,
                data: {
                    id: id,
                }
            }
        });
        $location.url(url);
    };

    return commonLssService;
});

var routeLoadingIndicator = function ($rootScope, $timeout, $templateCache) {
    return {
        restrict: 'E',
        //template: '<div ng-if="Data.isRouteLoading" style="z-index:999999;margin-top:17%;margin-bottom:17%;text-align:center;" class="alert alert-info"><strong>Loading.</strong> Please Wait...</div>',
        template: ' <div ng-if="Data.isRouteLoading" id="divShield" class="divShield modal-backdrop" style="z-index:99999; background-color:transparent;"> <div class="loaderImg"><div class="k-loading-mast k-loading-image k-loading-color" style="opacity:.7"></div></div></div>',
        link: function (scope, elem, attrs) {
            scope.Data =
                { isRouteLoading: false };
            $rootScope.$on('$routeChangeStart', function (event, next, current) {
                if (typeof (current) !== 'undefined') {
                    $templateCache.remove(current.templateUrl);
                }
                scope.Data.isRouteLoading = true;
            });

            $rootScope.$on('$routeChangeSuccess', function (event, next, current) {
                scope.Data.isRouteLoading = false;
            });
        }
    };
};
routeLoadingIndicator.$inject = ['$rootScope', '$timeout', '$templateCache'];

lssMvcApp.directive('routeLoadingIndicator', routeLoadingIndicator);

lssMvcApp.directive('ngEnter', function () {
    return function (scope, element, attrs) {
        element.bind("keydown keypress", function (event) {
            if (typeof scope.isSearchComboClosed !== 'undefined' && scope.isSearchComboClosed) {
                if (!scope.isSearchComboOpened) {
                    if (document.activeElement.tagName !== "BUTTON") {
                        if (event.which === 13) {
                            scope.$apply(function () {
                                scope.$eval(attrs.ngEnter);
                            });

                            event.preventDefault();
                        }
                    }
                }
                else {
                    scope.isSearchComboOpened = false;
                }
            }
            else {
                if (document.activeElement.tagName !== "BUTTON") {
                    if (event.which === 13) {
                        scope.$apply(function () {
                            scope.$eval(attrs.ngEnter);
                        });

                        event.preventDefault();
                    }
                }
            }
        });
    };
});
lssMvcApp.directive('ngEscape', function () {
    return function (scope, element, attrs) {
        element.bind('keydown keypress', function (event) {
            if (event.which === 27) {
                scope.$apply(function () {
                    scope.$eval(attrs.ngEscape);
                });

                event.preventDefault();
            }
        });
    };
});


//Validate Special Charcteras [~^<>/?|:"]
function ValidateSpclChars(id) {
    var input = $('#' + id).val();

    spclval = /[~^<>/?|:"]/gi;
    var isSplChar = spclval.test(input);
    if (isSplChar) {
        var textval = input.replace(spclval, '');
        $('#' + id).val(textval);
    }
}

function EscapeSpecialChars(str) {
    return String(str).replace(/([-()\[\]{}+?*.$\^|%_,:#<!\\])/g, '[$1]');
}

function xReplaceSpecialCharsIn(xText) {
    return (xText.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"));
}

lssMvcApp.directive('ngKeyPressed', function () {
    return function (scope, element, attrs) {
        element.bind('keydown keypress change select paste', function (e) {
            var regex;
            var type = e.currentTarget.attributes['ng-key-pressed'].nodeValue;
            if (type != '') {
                if (type === 'Numeric') {
                    regex = new RegExp("^[0-9]$");
                }
                else if (type === 'AlphaNumeric') {
                    regex = new RegExp("^[a-zA-Z0-9]+$");
                }
                else if (type === 'Alphabets') {
                    regex = new RegExp("^[a-zA-Z]+$");
                }
                else if (type === 'Alphabets&Specialchars') {
                    regex = new RegExp("^[a-zA-Z{}()?.'+-]+$");
                }
                var theEvent = e || window.event;
                var key = theEvent.keyCode || theEvent.which;
                if (key === 8 || key === 9 || key === 16 || key === 35 || key === 36 || key === 37 || key === 39 || key === 46) {
                    return;
                }
                if (theEvent.shiftKey && type === 'Numeric') {
                    e.preventDefault();
                    return;
                }
                if (e.type === "keydown" && (key === 96 || key === 97 || key === 98 || key === 99 || key === 100 || key === 101 || key === 102 || key === 103 || key === 104 || key === 105)) {
                    key = key - 48;
                }
                key = String.fromCharCode(key);

                if (!regex.test(key) && !theEvent.ctrlKey && e.type !== "paste") {
                    e.preventDefault();
                }
                else if (e.type === "paste") {
                    var _this = this;
                    // Short pause to wait for paste to complete
                    setTimeout(function () {
                        var text = $(_this).val();
                        var textArray = text.split('');
                        var isDirty = false;
                        $.each(textArray, function (index, value) {
                            if (!regex.test(value)) {
                                isDirty = true;
                            }
                        });
                        if (isDirty) {
                            $(_this).val("");
                        }
                    }, 100);
                }
            }
            else {
                localStorageService.add('cDirty', 'true');
            }
        }

        );
    };
});

lssMvcApp.directive('pgDivisionSearch', function () {
    return {
        restrict: 'E',
        transclude: true,
        scope: {
            commonObjectInfo: '=info',
            showsearchbutton: '=showsearchbutton',
            showdivisonoffice: '=showdivisonoffice',
            'search': '&onSearch'
        },
        templateUrl: 'Views/Admin/LetterFormat/Partials/_CommonDivisionLobSearch.html'
    };

});

lssMvcApp.directive('lssPage', ['commonLssService', '$rootScope', '$timeout', function (commonLssService, $rootScope, $timeout) {
    var link = function (scope, element, attrs) {
        var pageName = $(element).attr("pagename");
        commonLssService.loadFieldSettingsForPage(pageName);
    };

    return {
        link: {
            pre: link,
            post: function () { }
        }
    };
}]);
//LSS-7559 - Manu - Added change in AngularJS Interceptor, to handle the event, in case the access token is expired and get a new token issued.
//Changes are done in Request interceptor and ResponseError Interceptor
lssMvcApp.config(['$httpProvider', function ($httpProvider) {
    if ($httpProvider !== undefined && $httpProvider !== null) {
        $httpProvider.interceptors.push(['$q', '$location', '$injector', function ($q, $location, $injector) {
            var inflightAuthRequest = null;
            return {
                request: function (config) {
                    if (IsEncodeingOfAPIurl == true) {
                        var urlparmaters = "";
                        if (config.url.indexOf('API') > 0 && config.url.indexOf('token') < 0 && config.url.toString().indexOf('?') > 0) {
                            config.url = config.url.substring(0, config.url.toString().indexOf('?') + 1) +
                                encodeURIComponent(config.url.substring(config.url.toString().indexOf('?') + 1, config.url.toString().length));

                        }
                        else {
                            //This is to handle the when get request of $http in url dont show the parmater but it is in the params and show in the api url.
                            if (config.url.indexOf('API') > 0 && config.url.indexOf('token') < 0 && config.url.toString().indexOf('?') <= 0) {
                                if (config.params != undefined && config.params != null) {
                                    config.url = config.url + "?" + encodeURIComponent(config.paramSerializer(config.params));
                                    if (config.method.toUpperCase() != 'POST')
                                        config.params = null;
                                }
                            }

                        }
                    }
                    CheckJWTExpirationAndIssueNewToken();//LSS-7578 - Added code to check if token is expired, and issue a new token, before sending request to API
                    var userProfileData = localStorageService.get("userProfileData");
                    if (userProfileData !== undefined && userProfileData !== null)
                        config.headers['Authorization'] = "Bearer " + userProfileData.Token;
                    return config;
                },
                responseError: function (rejection) {
                    switch (rejection.status) {
                        case 401:
                            var deferred = $q.defer();
                            if (!inflightAuthRequest) {
                                inflightAuthRequest = {
                                    url: IsThirdPartyAddDisabledAPI,
                                    data: {
                                        iEnvId: localStorageService.get("userProfileData").EnvId,
                                    },
                                    dataType: "json",
                                    async: false
                                }
                            }
                            jQuery.ajax(inflightAuthRequest).success(function (data) {
                                inflightAuthRequest = null;
                                $injector.get("$http")(rejection.config).then(function (resp) {
                                    deferred.resolve(resp);
                                }, function (resp) {
                                    deferred.reject();
                                });
                            });
                            return deferred.promise();

                            break;
                        default:
                            var message = "An unexpected error has occurred in the LSS system.  Please provide the below details to your system administrator.</br></br>";
                            message += rejection.config.url.indexOf('/token') == -1 ? rejection.config.url : "Error with authentication system";
                            message += "</br></br>Error code: " + rejection.status;
                            message += "</br></br>" + rejection.data.ExceptionMessage;

                            // "showAPIFailureMessage" values is configured in LssConfig.js
                            if (showAPIFailureMessage) {
                                bootbox.alert({
                                    size: "large",
                                    title: "An error has occurred",
                                    message: message
                                });
                            }
                            return $q.reject(rejection);
                            break;
                    }

                }
            };
        }]);
    }
}]);

$(document).ajaxError(function (event, request, settings) {
    var message = "An unexpected error has occurred in the LSS system.  Please provide the below details to your system administrator.</br></br>";
    message += settings.url.indexOf('/token') == -1 ? settings.url : "Error with authentication system";
    message += "</br></br>Error code: " + request.status;
    if (typeof request.responseJSON !== 'undefined' && typeof request.responseJSON.ExceptionMessage !== 'undefined') {
        message += "</br></br>" + request.responseJSON.ExceptionMessage;
    }

    // "showAPIFailureMessage" values is configured in LssConfig.js
    if (showAPIFailureMessage) {
        bootbox.alert({
            size: "large",
            title: "An error has occurred",
            message: message
        });
    }
});

//LSS-5112: Added method for showing clear button in textbox
$(document).on('focusin mouseenter input', '.clearable', function () {
    $(this)[tog(this.value)]('x');
}).on('focusout mouseleave', '.clearable', function () {
    $(this).removeClass('x onX');
}).on('mousemove', '.x', function (e) {
    $(this)[tog(this.offsetWidth - 18 < e.clientX - this.getBoundingClientRect().left)]('onX');
}).on('touchstart click', '.onX', function (ev) {
    ev.preventDefault();
    $(this).removeClass('x onX').val('').change();
});

lssMvcApp.config(['$controllerProvider', function ($controllerProvider) {
    lssMvcApp.controllerProvider = $controllerProvider;
}]);

lssMvcApp.config(['$routeProvider', function ($routeProvider) {
    let routingPermissions = JSON.parse(sessionStorage.getItem("routingPermissions"));

    if (routingPermissions == null && localStorageService.get("userProfileData") != null) {
        // Use jquery ajax instead of $http module in order to make a synchronous request
        $.ajax({
            url: getVisiblePages,
            async: false,
            success: function (pageDataFromApi) {
                $.ajax({
                    url: routingConfig,
                    async: false,
                    success: function (keyUrlData) {
                        routingPermissions = $.grep(keyUrlData, function (e) { return pageDataFromApi.includes(e.Key) || (e.Key == ""); });
                        sessionStorage.setItem("routingPermissions", JSON.stringify(routingPermissions));
                        lssMvcApp.SetRoutingPermissions(routingPermissions, $routeProvider);
                    }
                });
            }
        });
    } else {
        if (routingPermissions == null) routingPermissions = [];
        lssMvcApp.SetRoutingPermissions(routingPermissions, $routeProvider);
    }
}]);

lssMvcApp.SetRoutingPermissions = function (routingPermissions, $routeProvider) {
    routingPermissions.forEach(function (route) {
        $routeProvider.when(route.URI + "/:ids?", {
            templateUrl: route.Page
        }).otherwise("/", { templateUrl: "Views/Home/Landing.html" });
    });
};

lssMvcApp.run(['$state', function ($state) {

}]);

CalculateWidth = function (current, input) {
    var width = 0;
    try {
        width = (input.offset().left + input.width()) - current.offset().left;
        if (width < input.width()) {
            width = input.width();
        }
        return Math.round(width);
    }
    catch (err) {

    }
}

lssMvcApp.factory('$exceptionHandler', ['$log', function ($log) {
    return function handler(exception, cause) {
        //bootbox.alert({
        //    size: "large",
        //    title: "An error has occurred",
        //    message: "An unexpected error has occurred in the LSS system.  Please provide the below details to your system administrator.</br></br>" + exception.message + "</br></br>" + exception.stack
        //});
    };
}]);

window.onerror = function handler(errorMsg, url, lineNumber) {
    //window.addEventListener('error', function (event) {
    //bootbox.alert({
    //    size: "large",
    //    title: "An error has occurred",
    //    message: "An unexpected error has occurred in the LSS system.  Please provide the below details to your system administrator.</br></br>" + errorMsg + "</br></br>" + window.location.href + ": " + lineNumber
    //});
};
//});

//Disable javascript native alert box
window.alert = function () { };