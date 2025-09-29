lssMvcApp.controllerProvider.register("InvoiceHomeCtrl", ['$scope', 'commonLssService', '$http', 'lssAPIFactory', function ($scope, commonLssService, $http, lssAPIFactory) {
    updateTokens();
    $scope.filterForFirms = "";
    var checkedIds = {};
    var MultiInvoicesRowUid = [];
    var multipleInvoicesId = [];
    var filterVisible = true;
    var isDefaultSearch = true;
    localStorageService.remove("sortingOrderArr");
    var sortingOrderArr = [];
    var applyFilter = 0;
    $scope.IsNumeric = false;
    $scope.PageName = "InvoiceHome";
    $scope.$on("fieldSettingsLoaded", function (e, labels, pagekey) {
        if (pagekey != 'INVHM')
            return

        $scope.ShowHomeGrid = true;

        $("#txtDataitem").keypress(function (e) {
            var dataItem = $("#listDataitem")[0].value;
            if (dataItem === "invoice_id" || dataItem === "matter_id") {
                if (e.which != 8 && e.which != 0 && (e.which < 48 || e.which > 57)) {
                    $("#errmsg").html("Digits Only").show().fadeOut("slow");
                    return false;
                }
            }
            else if (e.which === 34) {
                return false;
            }
        });

        $("#txtDataitem").bind("paste", function (e) {
            var letters = /^[0-9]+$/;
            var dataItem = $("#listDataitem")[0].value;
            if (dataItem === "invoice_id" || dataItem === "matter_id") {
                $scope.IsNumeric = true;
                var el = this;
                setTimeout(function () {
                    if (!el.value.match(letters)) {
                        el.value = el.value.replace(/\D/g, '');
                        $("#errmsg").html("Digits Only").show().fadeOut("slow");
                    }
                }, 0);
            }
            else {
                var el = this;
                setTimeout(function () {
                    el.value = el.value.replace(/["]/g, '');
                }, 0);
            }
            return true;
        });


        $("#txtDataitem").keypress(function (e) {
            var dataItem = $("#listDataitem")[0].value;
            if (dataItem === "matter_id") {
                //var dataitem_len = txtDataitem.value;
                if (txtDataitem.value.length == 8 && e.which > 47 && e.which < 58) {
                    $("#errmsg").html("Matter Id length exceeded").show().fadeOut("slow");
                    return false;
                }
            }
        });

        $("#txtDataitem").bind("paste", function (e) {
            var dataItem = $("#listDataitem")[0].value;
            if (dataItem === "matter_id") {
                var el = this;
                var dataitem_len = el.value;
                setTimeout(function () {
                    if (el.value.length > 8) {
                        el.value = el.value.replace(new RegExp(el.value.replace(dataitem_len, ''), 'g'), '');
                        $("#errmsg").html("Matter Id length exceeded").show().fadeOut("slow");
                    }
                }, 0);
            }
            return true;
        });

        function GetInvoiceFilterDateRanges() {
            $.ajax({
                url: getInvoiceFilterDateRangesAPI,
                data: {
                    envId: localStorageService.get("userProfileData").EnvId,
                    Phase: "HOM"
                },
                dataType: "json",
                async: true,
                success: function (result) {
                    $scope.MinRecDate = " (" + result.MinRecDate + ")";
                    $scope.MaxRecDate = " (" + result.MaxRecDate + ")";
                    $scope.MinFinDate = " (" + result.MinFinDate + ")";
                    $scope.MaxFinDate = " (" + result.MaxFinDate + ")";
                    $scope.MinInvDate = " (" + result.MinInvDate + ")";
                    $scope.MaxInvDate = " (" + result.MaxInvDate + ")";
                },
                error: function (result) {
                    alert(result);
                }
            });
        }

        var systemParentCoOptions = commonLssService.getSystemParentCompanyOptions();
        $scope.ExpandFilterInd = systemParentCoOptions[0].ExpandFilterSearchInd;


        function selectLoad(result) {
            var FirmbyName = (result.Firms).slice(0);

            $scope.dsFirm = new kendo.data.DataSource({
                data: FirmbyName,
                schema: {
                    model: {
                        fields: {
                            FirmId: {
                                type: "number"
                            },
                            FirmName: {
                                type: "string"
                            }
                        }
                    }
                }
            });

            getPhaseList();
            maxCountAssignAuditor = result.maxCountAssignAuditor;
            bindDivisionMultiSelectControl(result.Divisions);
            bindDivisionOfficeMultiSelectControl(result.DivisionOffices);
            bindFirmMultiSelectControl();
            bindPhaseMultiSelectControl();

        }

        function getPhaseList() {
            $.ajax({
                url: getAllPhases,
                data: {
                    envId: localStorageService.get("userProfileData").EnvId,
                    companyTypeCode: localStorageService.get("userProfileData").CompanyTypeCode,
                    companyId: localStorageService.get("userProfileData").CompanyId,
                    employeeId: localStorageService.get("userProfileData").EmployeeId
                },
                dataType: "json",
                async: false,
                cache: false,
                success: function (result) {
                    $scope.phases = result;
                }
            });
        }

        $scope.focusOnFirmGrid = function () {
            if ($($($('#firmsgrid').data('kendoGrid').tbody["0"]).find('input') > 0)) {
                $($($('#firmsgrid').data('kendoGrid').tbody["0"]).find('input')[0]).focus();
            }
        };

        $scope.filterFirms = function () {

            var grid = $('#firmsgrid').data('kendoGrid');

            var ds = $("#firmsgrid").data("kendoGrid").dataSource;
            ds.filter([

                {
                    "field": "FirmName",
                    "operator": "startswith",
                    "value": $scope.filterForFirms.toLowerCase()
                }
            ]);


        }

        function bindFirmMultiSelectControl() {

            var firmsgrid = $("#firmsgrid").kendoGrid({
                loadOnDemandSettings: {
                    enabled: true
                },
                dataSource: $scope.dsFirm,
                //height: 125,
                dataBound: onDataBoundFirmsGrid,
                pageable: false,
                selectable: true,
                filterable: false,
                sortable: false,
                scrollable: false,
                autoBind: false,
                columns: [
                  {
                      title: 'Select All',
                      headerTemplate: '<input type="checkbox" id="header-chb" class="k-checkbox"><label class ="k-checkbox-label" for="header-chb" style="margin-top: -5px;"></label>',
                      template: function (dataItem) {
                          if (checkedIds[dataItem.FirmId])
                              return '<input type="checkbox" id="' + dataItem.FirmId + '" class="k-checkbox" checked><label class ="k-checkbox-label" for="' + dataItem.FirmId + '"></label>'
                          else
                              return '<input type="checkbox" id="' + dataItem.FirmId + '" class="k-checkbox"><label class ="k-checkbox-label" for="' + dataItem.FirmId + '"></label>'
                      },
                      width: 40
                  },
                  {
                      field: "FirmName",
                      title: $scope.Labels.lblInvHmFirms
                  }
                ],
                editable: "inline"
            }).data("kendoGrid");
            firmsgrid.table.toggleClass('k-selectable');
            firmsgrid.table.on("click", ".k-checkbox", selectRow);
            firmsgrid.table.on("keydown", onGridKeydown);
            $('#header-chb').change(function (ev) {

                var checked = ev.target.checked;
                $('.k-checkbox').each(function (idx, item) {
                    if (item.id != "header-chb") {
                        if (checked) {
                            if (!($(item).closest('tr').is('.k-state-selected'))) {
                                $(item).click();
                            }
                        } else {
                            if ($(item).closest('tr').is('.k-state-selected')) {
                                $(item).click();
                            }
                        }
                    }
                });

            });
        }

        function onGridKeydown(e) {
            if (!e.shiftKey) {
                if (e.keyCode === kendo.keys.TAB) {
                    e.keyCode = 0;
                    var count = $($('#firmsgrid').data('kendoGrid').tbody["0"]).find('input').length;
                    if ($($('#firmsgrid').data('kendoGrid').tbody["0"]).find('input').length > 0) {
                        $($($('#firmsgrid').data('kendoGrid').tbody["0"]).find('input')[count - 1]).focusout(function () {
                            $('#submit').focus();
                        });
                    }
                    return;
                }
            }
        }

        function selectRow() {
            var checked = this.checked,
                row = $(this).closest("tr"),
                grid = $("#firmsgrid").data("kendoGrid"),
                dataItem = grid.dataItem(row);

            checkedIds[dataItem.FirmId] = checked;
            if (checked) {

                row.addClass("k-state-selected");
            } else {

                row.removeClass("k-state-selected");
            }
        }

        function onDataBoundFirmsGrid(e) {

            var view = this.dataSource.view();
            for (var i = 0; i < view.length; i++) {
                if (checkedIds[view[i].FirmId]) {
                    this.tbody.find("tr[data-uid='" + view[i].uid + "']")
                      .addClass("k-state-selected")
                      .find(".checkbox")
                      .attr("checked", "checked");
                }
            }
            //$('#firmsgrid .k-grid-content.k-auto-scrollable').removeClass('k-grid-content k-auto-scrollable');
        }

        function bindPhaseMultiSelectControl() {
            let tempObj = $('#phaseitems_listbox');
            if (typeof tempObj !== 'undefined' && typeof tempObj.length !== 'undefined' && tempObj.length > 0) {
                tempObj.remove();
            }
            tempObj = $('#phaseitems_list');
            if (typeof tempObj !== 'undefined' && typeof tempObj.length !== 'undefined' && tempObj.length > 0) {
                tempObj.remove();
            }
            tempObj = $('#phaseitems-list');
            if (typeof tempObj !== 'undefined' && typeof tempObj.length !== 'undefined' && tempObj.length > 0) {
                tempObj.remove();
            }
            $("#phaseitems").kendoMultiSelect({
                dataTextField: "Desc",
                dataValueField: "Code",
                dataSource: { data: $scope.phases, sort: { field: 'Desc', dir: 'asc' } },
                dataBound: function () {
                    var items = this.ul.find("li");
                    setTimeout(function () {
                        checkInputs(items);
                    });
                },
                itemTemplate: "<input type='checkbox'/> #:data.Desc#",
                headerTemplate: "<div><input type='checkbox' id='phaseHeader'><label> Select All</label></div>",
                autoClose: false,

                change: function () {
                    var items = this.ul.find("li");
                    checkInputs(items);
                }
            });

            $('#phaseHeader').click(function () {
                if ($(this).is(':checked')) {
                    $('#phaseitems_listbox').find("li").each(function () {
                        if ($(this).find("input").prop("checked") == false)
                            $(this).trigger("click");
                    });
                } else {
                    $('#phaseitems_listbox').find("li").each(function () {
                        if ($(this).find("input").prop("checked") == true)
                            $(this).trigger("click");
                    });
                }
            });

            $('#phasecontainerDiv').keydown(function (e) {
                $("#phaseHeader").attr("checked", false);
            });
        }

        function getMenuId(currentMenuId) {
            var _returnMenuId = "Return";
            switch (currentMenuId) {
                case "divBtnViewInvoice":
                    _returnMenuId = "OriginalInvoice";
                    break;
                case "lfBtnViewInvoice":
                    _returnMenuId = "OriginalInvoice";
                    break;
                case "divBtnPrelimReport":
                    _returnMenuId = "PreliminaryReport";
                    break;
                case "divBtnRecapLetter":
                    _returnMenuId = "InvoiceHomeRecapReport";
                    localStorageService.add("ReconsiderationLetterEmailWithNotes", '');
                    localStorageService.add("OpenReconFromHome", false); //LSS-5588
                    break;
                case "lfBtnRecapLetter":
                    _returnMenuId = "InvoiceHomeRecapReport";
                    localStorageService.add("ReconsiderationLetterEmailWithNotes", '');
                    localStorageService.add("OpenReconFromHome", false);//LSS-5588
                    break;
                case "divBtnRecapWNotes":
                    _returnMenuId = "InvoiceHomeRecapReport";
                    localStorageService.add("ReconsiderationLetterEmailWithNotes", 'Notes');
                    localStorageService.add("OpenReconFromHome", false);//LSS-5588
                    break;
                case "divBtnReconWNotes":
                    _returnMenuId = "InvoiceHomeRecapReport";//LSS-5588
                    localStorageService.add("ReconsiderationLetterEmailWithNotes", 'InternalNotes');
                    localStorageService.add("OpenReconFromHome", true);//LSS-5588
                    break;
                case "divBtnReconLetter":
                    _returnMenuId = "InvoiceHomeRecapReport";//LSS-5588
                    localStorageService.add("ReconsiderationLetterEmailWithNotes", '');
                    localStorageService.add("OpenReconFromHome", true);//LSS-5588
                    break;
                case "lfBtnReconLetter":
                    _returnMenuId = "InvoiceHomeRecapReport";//LSS-5588
                    localStorageService.add("ReconsiderationLetterEmailWithNotes", '');
                    localStorageService.add("OpenReconFromHome", true);//LSS-5588
                    break;
                case "divBtnNotifLetter":
                    _returnMenuId = "NotificationLetter";
                    break;
                case "divBtnInvDocuments":
                    _returnMenuId = "InvoiceDocuments";
                    localStorageService.add("InvoiceDocuments", 'InvHome');
                    break;
                case "lfBtnInvDocuments":
                    _returnMenuId = "InvoiceDocuments";
                    localStorageService.add("InvoiceDocuments", 'InvHome');
                    break;
                case "divBtnInvLineItems":
                    _returnMenuId = "InvoiceLineItems";
                    localStorageService.add("InvoiceLineItems", 'InvHome');
                    break;
                default:
                    _returnMenuId = "Return";
            }
            return _returnMenuId;
        }

        function parseJSONVal(objList) {
            if (objList !== null) {
                var jsonStr = objList;
                return jsonStr;
            }
            else {
                return [];
            }
        }

        function EnableDisableMenuIcon(controlName, disable) {
            $('#' + controlName).prop('disabled', disable);
            if (disable)
                $('#' + controlName).css('opacity', '.5');
            else
                $('#' + controlName).css('opacity', '1');
        }

        function onInvoiceGridRowSelect(arg) {
            var row = this.select().closest("tr");
            var grid = $("#InvoiceGrid").data("kendoGrid");
            var dataItem = grid.dataItem(row);
            //LSS-9619
            if (!MultiInvoicesRowUid.includes(dataItem.uid)) {
                multipleInvoicesId.push(dataItem.InvoiceID);
                MultiInvoicesRowUid.push(dataItem.uid);
            } else {
                MultiInvoicesRowUid.splice(MultiInvoicesRowUid.indexOf(dataItem.uid), 1);
                multipleInvoicesId.splice(multipleInvoicesId.indexOf(dataItem.InvoiceID), 1);
                row.removeClass("k-state-selected");
            }
            
            if (MultiInvoicesRowUid.length > 0) {
                for (var i = 0; i < MultiInvoicesRowUid.length; i++) {
                    var grid = $("#InvoiceGrid").data("kendoGrid");
                    var allRows = grid.items();
                    $.each(allRows, function (index, value) {
                        var row = $("#InvoiceGrid").data("kendoGrid").tbody.find("tr[data-uid='" + MultiInvoicesRowUid[i] + "']");
                        row.addClass("k-state-selected");
                    });
                }
                localStorageService.remove("multipleInvoiceIds");
                localStorageService.add("multipleInvoiceIds", multipleInvoicesId.toString());
            }

            if (MultiInvoicesRowUid.length === 1) {
                var row = $("#InvoiceGrid").data("kendoGrid").tbody.find("tr[data-uid='" + MultiInvoicesRowUid[0] + "']");
                var dataItem = grid.dataItem(row);
                $scope.invPhaseCode = dataItem.PhaseCd;
                $scope.SelectedInvoiceId = dataItem.InvoiceID;
                $scope.SelectedMatterId = dataItem.MatterID;
                localStorageService.add("invPhaseCode", $scope.invPhaseCode);
                localStorageService.remove("selectedinvoices");
                localStorageService.add("selectedinvoices", $scope.SelectedInvoiceId);
                localStorageService.add("selectedmatter", $scope.SelectedMatterId);

                EnableValidMenuIcons(dataItem.PhaseCd, dataItem.Milestone, dataItem.NotInd);

                var IsDocumentAttached = $scope.CheckDocumentAttached($scope.SelectedInvoiceId);
                if (IsDocumentAttached == 'Y') {
                    if ($scope.CompanyTypeCode === "D")
                        EnableDisableMenuIcon('divBtnInvDocuments', false);
                    else
                        EnableDisableMenuIcon('lfBtnInvDocuments', false);
                }

                EnableDisableMenuIcon('divBtnInvLineItems', false);
            }
            else if (MultiInvoicesRowUid.length >= 1) {
                DisableAllMenuIcons();
                EnableDisableMenuIcon('divBtnInvLineItems', false);
            }
            else {
                DisableAllMenuIcons();
            }
        }

        function DisableAllMenuIcons() {
            EnableDisableMenuIcon('divBtnInvLineItems', true);
            $('#divMenuBarPanel').find('button').prop('disabled', true); 
            $('#divMenuBarPanel').find('button').css('opacity', '.5');
            EnableDisableMenuIcon('divBtnReturnToHomePage', false);
            $('#LFMenuBarPanel').find('button').prop('disabled', true); 
            $('#LFMenuBarPanel').find('button').css('opacity', '.5');
            EnableDisableMenuIcon('lfBtnReturnToHomePage', false);
        }

        function EnableValidMenuIcons(PhaseCd, Milestone, NotInd) {
            if ($scope.CompanyTypeCode === "D") { 
                $('#divMenuBarPanel').find('button').prop('disabled', true); 
                $('#divMenuBarPanel').find('button').css('opacity', '.5');
                EnableDisableMenuIcon('divBtnReturnToHomePage', false);
                EnableDisableMenuIcon('divBtnViewInvoice', false);
                switch (PhaseCd) {
                    case 'FAR':
                        break;
                    case 'RECAP':
                    case 'IRE':
                    case 'RCO':
                    case 'RAP':
                        EnableDisableMenuIcon('divBtnRecapLetter', false);
                        EnableDisableMenuIcon('divBtnRecapWNotes', false);
                        if (PhaseCd === 'IRE' || PhaseCd === 'RCO' || PhaseCd === 'RAP') {
                            EnableDisableMenuIcon('divBtnReconLetter', false);
                            EnableDisableMenuIcon('divBtnReconWNotes', false);
                        }
                        if (NotInd == "Y")
                            EnableDisableMenuIcon('divBtnNotifLetter', false);
                        else
                            EnableDisableMenuIcon('divBtnNotifLetter', true);
                        break;
                    case 'RES':
                        // LSS-11391 - Fixed with condition
                        if (NotInd == "Y")
                            EnableDisableMenuIcon('divBtnNotifLetter', false);
                        else
                            EnableDisableMenuIcon('divBtnNotifLetter', true);
                        break;
                    case 'APL':
                        EnableDisableMenuIcon('divBtnRecapLetter', false);
                        EnableDisableMenuIcon('divBtnRecapWNotes', false);
                        if (NotInd == "Y")
                            EnableDisableMenuIcon('divBtnNotifLetter', false);
                        else
                            EnableDisableMenuIcon('divBtnNotifLetter', true);
                        break;
                    case 'RPT':
                        if (Milestone == 'FIN') {
                            EnableDisableMenuIcon('divBtnRecapLetter', false);
                        }
                        else {
                            EnableDisableMenuIcon('divBtnPrelimReport', false);
                        }
                        if (NotInd == "Y")
                            EnableDisableMenuIcon('divBtnNotifLetter', false);
                        else
                            EnableDisableMenuIcon('divBtnNotifLetter', true);
                        break;
                    default:
                        EnableDisableMenuIcon('divBtnPrelimReport', false);
                        if (NotInd == "Y")
                            EnableDisableMenuIcon('divBtnNotifLetter', false);
                        else
                            EnableDisableMenuIcon('divBtnNotifLetter', true);
                        break;
                }
            } else { 
                $('#LFMenuBarPanel').find('button').prop('disabled', true); 
                $('#LFMenuBarPanel').find('button').css('opacity', '.5');
                EnableDisableMenuIcon('lfBtnReturnToHomePage', false);
                EnableDisableMenuIcon('lfBtnViewInvoice', false);
                switch (PhaseCd) {
                    case 'FAR':
                        break;
                    case 'RECAP':
                    case 'IRE':
                    case 'RCO':
                    case 'RAP':
                        EnableDisableMenuIcon('lfBtnRecapLetter', false);
                        if (PhaseCd === 'RCO')
                            EnableDisableMenuIcon('lfBtnReconLetter', false);

                        break;
                    case 'RES':
                        EnableDisableMenuIcon('lfBtnInvDocuments', false);
                        break;
                    case 'APL':
                        EnableDisableMenuIcon('lfBtnRecapLetter', false);
                    default:
                        break;
                }
            }
        }

        function fnRadioBtn(selectValue) {
            $scope.IsNumeric = false;
            $("#txtDataitem").attr("disabled", false);
            $("#rdBegin").prop("checked", false);
            $("#rdContain").prop("checked", false);
            $("#rdExact").prop("checked", false);

            switch (selectValue) {

                case "matter_id":
                    {
                        $scope.IsNumeric = true;
                        $("#rdExact").prop("checked", true);
                        $scope.filterType = "e";
                        break;

                    }
                case "invoice_id":
                    {
                        $scope.IsNumeric = true;
                        $("#rdExact").prop("checked", true);
                        $scope.filterType = "e";
                        break;

                    }
                case "matter":
                    {

                        $("#rdContain").prop("checked", true);
                        $scope.filterType = "c";
                        break;

                    }
                case "adjuster_full_name":
                    {

                        $("#rdContain").prop("checked", true);
                        $scope.filterType = "c";
                        break;

                    }
                case "assigned_full_name":
                    {

                        $("#rdContain").prop("checked", true);
                        $scope.filterType = "c";
                        break;

                    }
                case "firm_invoice_no":
                    {

                        $("#rdBegin").prop("checked", true);
                        $scope.filterType = "b";
                        break;

                    }
                case "claim_number":
                    {

                        $("#rdBegin").prop("checked", true);
                        $scope.filterType = "b";
                        break;

                    }
                case "checked_out_by_employee_name":
                    {

                        $("#rdBegin").prop("checked", true);
                        $scope.filterType = "b";
                        break;

                    }
            }
        }

        function bindDivisionMultiSelectControl(dsDivisions) {
            let tempObj = $('#divisionitems_listbox');
            if (typeof tempObj !== 'undefined' && typeof tempObj.length !== 'undefined' && tempObj.length > 0) {
                tempObj.remove();
            }
            tempObj = $('#divisionitems_list');
            if (typeof tempObj !== 'undefined' && typeof tempObj.length !== 'undefined' && tempObj.length > 0) {
                tempObj.remove();
            }

            $("#divisionitems").kendoMultiSelect({
                dataTextField: "DivisionName",
                dataValueField: "DivisionId",
                value: $scope.searchSelectedValues.divisions,
                dataSource: dsDivisions,
                dataBound: function () {
                    var items = this.ul.find("li");
                    setTimeout(function () {
                        checkInputs(items);
                    });
                },
                itemTemplate: "<input type='checkbox'/> #:data.DivisionName#",
                headerTemplate: "<div><input type='checkbox' id='divisionHeader'><label> Select All</label></div>",
                autoClose: false,

                change: function () {
                    var items = this.ul.find("li");
                    checkInputs(items);
                },
                open: function () {
                    let items = this.ul.find("li");
                    let selected = $("#divisionitems").data("kendoMultiSelect").value();

                    if (selected.length == items.length) {
                        $('#divisionHeader').prop("checked", true);
                    } else {
                        $('#divisionHeader').prop("checked", false);
                    }
                }
            });

            $(document).off('click', '#divisionHeader');
            $(document).on('click', '#divisionHeader', function () {
                if ($(this).is(':checked')) {
                    $('#divisionitems_listbox').find("li").each(function () {
                        if ($(this).find("input").prop("checked") == false)
                            $(this).trigger("click");
                    });
                } else {
                    $('#divisionitems_listbox').find("li").each(function () {
                        if ($(this).find("input").prop("checked") == true)
                            $(this).trigger("click");
                    });
                }
            });

            $('#divisioncontainerDiv').keydown(function (e) {
                $("#divisionHeader").attr("checked", false);
            });
        }

        function bindDivisionOfficeMultiSelectControl(dsDivisionOffices) {
            let tempObj = $('#DivisionOfficeitems_listbox');
            if (typeof tempObj !== 'undefined' && typeof tempObj.length !== 'undefined' && tempObj.length > 0) {
                tempObj.remove();
            }
            tempObj = $('#DivisionOfficeitems_list');
            if (typeof tempObj !== 'undefined' && typeof tempObj.length !== 'undefined' && tempObj.length > 0) {
                tempObj.remove();
            }

            $("#DivisionOfficeitems").kendoMultiSelect({
                dataTextField: "DivOfficeName",
                dataValueField: "DivOfficeId",
                dataSource: dsDivisionOffices,
                dataBound: function () {
                    var items = this.ul.find("li");
                    setTimeout(function () {
                        checkInputs(items);
                    });
                },
                value: $scope.searchSelectedValues.divisionOffices,
                itemTemplate: "<input type='checkbox'/> #:data.DivOfficeName#",
                headerTemplate: "<div><input type='checkbox' id='DivisionOfficeHeader'><label> Select All</label></div>",
                autoClose: false,

                change: function () {
                    var items = this.ul.find("li");
                    checkInputs(items);
                }
            });
            $(document).off('click', '#DivisionOfficeHeader');
            $(document).on('click', '#DivisionOfficeHeader', function () {
                if ($(this).is(':checked')) {
                    $('#DivisionOfficeitems_listbox').find("li").each(function () {
                        if ($(this).find("input").prop("checked") == false)
                            $(this).trigger("click");
                    });
                } else {
                    $('#DivisionOfficeitems_listbox').find("li").each(function () {
                        if ($(this).find("input").prop("checked") == true)
                            $(this).trigger("click");
                    });
                }
            });

            $('#DivisionOfficecontainerDiv').keydown(function (e) {
                $("#DivisionOfficeHeader").attr("checked", false);
            });
        }

        if (typeof ($scope.PagePostBack) === 'undefined' || $scope.PagePostBack == false) {
            $scope.Labels = commonLssService.getCurrentLabels();
            commonLssService.setTitle($scope.Labels.InvoiceHomeTitle);
            $scope.CompanyTypeCode = localStorageService.get("userProfileData").CompanyTypeCode;

            $scope.selectedMenu = "";
            $scope.InitialFlag = true;

            $scope.searchSelectedValues = {};
            $scope.searchSelectedValues.sortOrder = "";
            $scope.searchSelectedValues.sortClause = "";

            if (localStorageService.get("userProfileData").CompanyTypeCode === 'D') {
                $scope.isFirm = false;
            }
            else {
                $scope.isFirm = true;

            }

            localStorageService.add("invoiceSortXml", "");
            GetInvoiceFilterDateRanges();
            function getFirmInvoiceSummary() {
                $.ajax({
                    url: getInvoiceFirmSummaryDataAPI,
                    dataType: "json",
                    async: false,
                    cache: false,
                    success: function (result) {
                        $scope.SubmissionProcessData = result.SubmissionInfo;
                        $scope.ApprovalProcessData = result.ReviewInfo;
                    },
                    error: function (result) {
                        alert(result);
                    }
                });
            }

            $scope.LFHomeSubmissionGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Lawfirm Home Submission Grid Export', 'LFHomeSubmissionGrid'));
            $scope.LFHomeApprovalGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Lawfirm Home Approval Grid Export', 'LFHomeApprovalGrid'));

            $scope.$watch('chkProcess', function (value) {
                if ($scope.chkProcess === "S") {
                    $scope.ShowSubmissionGrid = true;
                    $scope.LFHomeSubmissionGrid = $("#LFHomeSubmissionGrid").data("kendoGrid");
                    if ($scope.LFHomeSubmissionGrid !== undefined)
                        $scope.LFHomeSubmissionGrid.dataSource.page(1);
                } else {
                    $scope.ShowSubmissionGrid = false;
                    $scope.LFHomeApprovalGrid = $("#LFHomeApprovalGrid").data("kendoGrid");
                    if ($scope.LFHomeApprovalGrid !== undefined)
                        $scope.LFHomeApprovalGrid.dataSource.page(1);
                }
            });

            $scope.sortCriteria = function () {
                localStorageService.add("invPhaseCode", "HOM");
                var _url = returnAppUrl(true) + "/Views/Tools/InvoiceSearch/InvoiceSearchSort.html?POPUP=true";
                commonLssService.showInModalWindow($("#dialog"), $scope.dialog, $scope.Labels.lblInvHmInvSrtTitle, _url, $(window).width() - 850 + "px", $(window).height() - 300 + "px", null, $scope.onInvoiceSortClose);
            }

            $scope.onInvoiceSortClose = function () {
                if (JSON.parse(localStorageService.get("invoiceSortList")) != "") {
                    $scope.SortList = JSON.parse(localStorageService.get("invoiceSortList"));
                }

                if (localStorageService.get("sortingOrderArr") != null)
                    sortingOrderArr = localStorageService.get("sortingOrderArr");
                if (localStorageService.get("invoiceSortListForTextArea") != null)
                    $("#txtSortitem")[0].value = localStorageService.get("invoiceSortListForTextArea");
                $scope.searchSelectedValues.sortOrder = localStorageService.get("invoiceSortXml");
                $scope.searchSelectedValues.sortClause = localStorageService.get("invoiceSortListOrderBy");
                localStorageService.add("invPhaseCode", $scope.invPhaseCode);
                $scope.invoiceFiltersSave();

            }

            $scope.clearSortFilter = function () {
                $("#txtSortitem")[0].value = "";
                localStorageService.add("invoiceSortXml", "");
                localStorageService.add("invoiceSortListForTextArea", "");
                localStorageService.add("invoiceSortListOrderBy", "");
                localStorageService.add("invoiceSortList", "");
                $scope.searchSelectedValues.sortOrder = "";
                $scope.searchSelectedValues.sortClause = "";
                $scope.SortList = "";

            }

            $scope.invoiceFiltersSave = function () {
                $.ajax({
                    url: insertInvoiceSortCriteriaAPI,
                    data: {
                        envID: localStorageService.get("userProfileData").EnvId,
                        employeeId: localStorageService.get("userProfileData").EmployeeId,
                        phase: "HOM",
                        xmlSort: $scope.searchSelectedValues.sortOrder === "" ? '<sort-order></sort-order>' : $scope.searchSelectedValues.sortOrder

                    },
                    async: true,
                });

            }

            $scope.GetSearchData = function () {
                var entryFltsDataItem = "";
                var dataItemValue = "";
                var recFromDate = "";
                var recToDate = "";
                var invFromDate = "";
                var invToDate = "";
                var finalFromDate = "";
                var finalToDate = "";
                var filtertypevalue = "";
                $scope.selectMatterId = "";
                $scope.selectDivisionId = "";
                $scope.selectFirmId = "";
                $scope.gridData.PageNumber;
                $scope.gridData.TotalRecordToFetch;
                isDefaultSearch = true;


                dataItemValue = $("#txtDataitem").val();
                if ($scope.IsNumeric && dataItemValue !== null && dataItemValue !== "" && $("#listDataitem").val() !== "matter_id" && dataItemValue.length > 0 && dataItemValue > 2147483647) {
                    showLssMessage($scope.Labels.LegalSolutionsSuite, 'Data item value in search criteria is out of range. It cannot be greater than 2147483647');
                    return false;
                }

                if ($scope.IsNumeric && $("#listDataitem").val() == "matter_id" && dataItemValue.length > 8) {
                    showLssMessage($scope.Labels.LegalSolutionsSuite, 'Length of Matter Id cannot be greater 8 digits');
                    return false;
                }

                if (dataItemValue !== null && dataItemValue !== "" && dataItemValue.length > 0) isDefaultSearch = false;

                if (($scope.gridData.sort != undefined) && ($scope.gridData.sort.length != 0) && (applyFilter == 0)) {
                    for (var i = 0; i <= $scope.GridSortData.length - 1; i++) {
                        if ($scope.GridSortData[i].key == $scope.gridData.field) {
                            $scope.value = $scope.GridSortData[i].Value;
                            break;
                        }
                    }

                    sortingOrderArr = [{ Sequence: 1, SortOrder: $scope.gridData.direction, InvoiceKey: $scope.value, InvoiceText: $scope.gridData.field }];
                }

                var isValidDateFormat = true;
                if ($('#receiptFrom')[0].value != '') {
                    recFromDate = kendo.toString($('#receiptFrom')[0].value, "MM/dd/yyyy");
                    if (isValidDateFormat == true) isValidDateFormat = isValidDate(recFromDate);
                    isDefaultSearch = false;
                }
                if ($('#receiptTo')[0].value != '') {
                    recToDate = kendo.toString($('#receiptTo')[0].value, "MM/dd/yyyy");
                    if (isValidDateFormat == true) isValidDateFormat = isValidDate(recToDate);
                    isDefaultSearch = false;
                }
                if ($('#invoiceFrom')[0].value != '') {
                    invFromDate = kendo.toString($('#invoiceFrom')[0].value, "MM/dd/yyyy");
                    if (isValidDateFormat == true) isValidDateFormat = isValidDate(invFromDate);
                    isDefaultSearch = false;
                }
                if ($('#invoiceTo')[0].value != '') {
                    invToDate = kendo.toString($('#invoiceTo')[0].value, "MM/dd/yyyy");
                    if (isValidDateFormat == true) isValidDateFormat = isValidDate(invToDate);
                    isDefaultSearch = false;
                }
                if ($('#FinalizationFrom')[0].value != '') {
                    finalFromDate = kendo.toString($('#FinalizationFrom')[0].value, "MM/dd/yyyy");
                    if (isValidDateFormat == true) isValidDateFormat = isValidDate(finalFromDate);
                    isDefaultSearch = false;
                }
                if ($('#FinalizationTo')[0].value != '') {
                    finalToDate = kendo.toString($('#FinalizationTo')[0].value, "MM/dd/yyyy");
                    if (isValidDateFormat == true) isValidDateFormat = isValidDate(finalToDate);
                    isDefaultSearch = false;
                }

                if (isValidDateFormat == false) {
                    showLssMessage($scope.Labels.LegalSolutionsSuite, 'Invalid date format. Please enter the date in MM/DD/YYYY format.');
                    return false;
                }

                if (($('#receiptFrom')[0].value != '') && ($('#receiptTo')[0].value != '')) {
                    var receiptfromdate = new Date(($('#receiptFrom')[0].value));
                    var receipttodate = new Date(($('#receiptTo')[0].value));
                    if (receiptfromdate > receipttodate) {
                        ValidDateError = true;
                        showLssNotification('Info', "Receipt To must be greater than  Receipt From field.", 'error');
                    }
                }
                if (($('#invoiceFrom')[0].value != '') && ($('#invoiceTo')[0].value != '')) {
                    var invoicefromdate = new Date(($('#invoiceFrom')[0].value));
                    var invoicetodate = new Date(($('#invoiceTo')[0].value));
                    if (invoicefromdate > invoicetodate) {
                        ValidDateError = true;
                        showLssNotification('Info', "Invoice To field must be greater than Invoice From field.", 'error');
                    }
                }
                if (($('#FinalizationFrom')[0].value != '') && ($('#FinalizationTo')[0].value != '')) {
                    var finalizefromdate = new Date(($('#FinalizationFrom')[0].value));
                    var finalizetodate = new Date(($('#FinalizationTo')[0].value));
                    if (finalizefromdate > finalizetodate) {
                        ValidDateError = true;
                        showLssNotification('Info', "Finalized To field must be greater than Invoice Finalized From field.", 'error');
                    }
                }

                if (dataItemValue !== null && dataItemValue !== "" && dataItemValue.length > 0) {
                    entryFltsDataItem = $("#listDataitem").val();

                    if (typeof $scope.filterType === "undefined")
                        filtertypevalue = "";
                    else if ($scope.filterType === null) {
                        $("#rdExact").prop("checked", true);
                        entryFltsDataItem = 'invoice_id';
                        filtertypevalue = "e";
                    }
                    else
                        filtertypevalue = $scope.filterType;
                }

                //dataItemValue = $("#txtDataitem").val();
                //if (dataItemValue !== null && dataItemValue !== '') isDefaultSearch = false;

                $scope.searchSelectedValues.divisions = $("#divisionitems").data("kendoMultiSelect").value();
                $scope.searchSelectedValues.divisionOffices = $("#DivisionOfficeitems").data("kendoMultiSelect").value();
                if (!jQuery.isEmptyObject(checkedIds)) {
                    $scope.searchSelectedValues.listFirms = checkedIds;
                }
                else if (!jQuery.isEmptyObject($scope.searchSelectedValues.listFirms)) {
                    var test = "";

                    for (var i in $scope.searchSelectedValues.listFirms) {
                        test = $scope.searchSelectedValues.listFirms[i];

                        checkedIds[test] = true;
                    }
                }
                $scope.searchSelectedValues.listPhases = $("#phaseitems").data("kendoMultiSelect").value();

                let firms = $.map(checkedIds, function (value, index) {
                    if (value == true) {
                        return index;
                    }
                });
                
                if (typeof sortingOrderArr === 'undefined' || sortingOrderArr.length < 1) {
                    if (localStorageService.get("sortingOrderArr") != null && $scope.searchSelectedValues.sortOrder != "") {
                        sortingOrderArr = localStorageService.get("sortingOrderArr");
                    }
                    else {
                        sortingOrderArr = [];
                    }
                }

                if ($scope.searchSelectedValues.divisions.length >= 1) isDefaultSearch = false;
                if ($scope.searchSelectedValues.divisionOffices.length >= 1) isDefaultSearch = false;
                if ($scope.searchSelectedValues.listPhases.length >= 1) isDefaultSearch = false;
                if (firms.length >= 1) isDefaultSearch = false;

                if (isDefaultSearch)
                    $("#filterSortFin").css("background-color", "transparent");
                else
                    $("#filterSortFin").attr('style', 'background-color: red !important');

                return {
                    divisions: $scope.searchSelectedValues.divisions,
                    divisionOffices: $scope.searchSelectedValues.divisionOffices,
                    listPhases: $scope.searchSelectedValues.listPhases,

                    receiptDateFrom: recFromDate,
                    receiptDateTo: recToDate,
                    invoiceDateFrom: invFromDate,
                    invoiceDateTo: invToDate,
                    FinalizationFromDate: finalFromDate,
                    FinalizationToDate: finalToDate,

                    dataItemFiltertype: filtertypevalue,
                    strEntryFltsDataItem: entryFltsDataItem,
                    DataItemValue: dataItemValue,
                    firms: firms,
                    sortingOrder: sortingOrderArr,
                    sortClause: $scope.searchSelectedValues.sortClause,
                    gridFilter: $scope.GetGridFilterData($("#InvoiceGrid").data('kendoGrid').dataSource.filter()),
                    startRecord: $scope.gridData.PageNumber,
                    pageSize: $scope.gridData.TotalRecordToFetch
                };
            };

            $scope.GetGridFilterData = function (data) {
                if (data) {
                    var gridFilter = [];

                    var outPair = { logic: data.logic, filters: [] };
                    $.each(data.filters, function (field, outFilterValue) {
                        if (outFilterValue['field']) {
                            var fieldName = $scope.GetGridFieldName(outFilterValue['field']);
                            let filterValue = outFilterValue['value'];
                            if (fieldName.toLowerCase() === 'phase_cd' && filterValue.toUpperCase() === 'RECAP') filterValue = 'RPT';
                            if (fieldName.indexOf("_dt") > 0 || fieldName.indexOf("_DT") > 0) {
                                filterValue = kendo.toString(outFilterValue['value'], "d");
                            }
                            outPair.filters.push({ field: fieldName, operators: outFilterValue['operator'], value: filterValue })
                        } else {
                            var inPair = { logic: outFilterValue['logic'], filters: [] };
                            $.each(outFilterValue['filters'], function (field, inFilterValue) {
                                var fieldName = $scope.GetGridFieldName(inFilterValue['field']);
                                inPair.filters.push({ field: fieldName, operators: inFilterValue['operator'], value: inFilterValue['value'] })
                            });
                            gridFilter.push(inPair);
                        }
                    });
                    gridFilter.push(outPair);
                    return gridFilter;
                }
                return null;
            }

            $scope.GetGridFieldName = function (field) {
                switch (field) {
                    case 'ReceivedDate':
                        return 'receipt_dt';
                    case 'OriginalAmount':
                        return 'original_amt';
                    case 'MatterName':
                        return 'matter';
                    case 'MatterID':
                        return 'matter_id';
                    case 'Firm':
                        return 'firm';
                    case 'InvoiceID':
                        return 'invoice_id';
                    case 'ClaimNumber':
                        return 'claim_number';
                    case 'FirmInvoiceNumber':
                        return 'firm_invoice_no';
                    case 'PhaseCd':
                        return 'phase_cd';
                    case 'Milestone':
                        return 'milestone';
                    case 'InvoiceDate':
                        return 'invoice_dt';
                    case 'CheckNumber':
                        return 'check_number';
                    case 'PaymentDate':
                        return 'payment_dt';
                    case 'Currency':
                        return 'curr_cd';
                }
            }


            $scope.GetGridColumnName = function (field) {
                switch (field) {
                    case "firm_invoice_no":
                        return 'FirmInvoiceNo';
                    case "Division":
                        return 'Division';
                    case "invoice_id":
                        return 'InvoiceID';
                    case "invoice_date":
                        return 'InvoiceDate';
                    case "Firm":
                        return 'Firm';
                    case "total_line_items":
                        return 'TotLineItems';
                    case "matter":
                        return 'MatterName';
                    case "adjuster_full_name":
                        return 'AdjFullName';
                    case "receipt_date":
                        return 'ReceiptDate';
                    case "base_amount":
                        return 'BaseAmount';
                    case "line_of_business_cd":
                        return 'LineBussCode';
                    case "matter_id":
                        return 'MatterID';
                    case "claim_number":
                        return 'ClaimNo';
                    case "no_days":
                        return 'NoDays';
                    case "currency_cd":
                        return 'CurrencyCd';
                    case "MStatus":
                        return 'MStatus';
                    case "CheckedOutName":
                        return 'CheckedOutName';
                    default:
                        return field;
                }
            };

            $scope.InvoiceFilterSelectedValues = function () {
                $.ajax({
                    url: getInvoiceSearchSortCriteriaAPI,
                    data: {
                        envID: localStorageService.get("userProfileData").EnvId,
                        employeeId: localStorageService.get("userProfileData").EmployeeId,
                        phase: "HOM"
                    },
                    cache: false,
                    async: false,
                    success: function (result) {
                        var data = result.SortOrder;
                        sortingOrderArr = data;
                        var sequence = 0;
                        var jsonString = '';
                        var textAreaString = '';
                        var dateRange;
                        var xmlString = '<sort-order>';
                        for (var i = 0; i < data.length; i++) {
                            if (data[i].SortOrder !== null) {
                                sequence++;
                                jsonString += '{ field:"' + $scope.GetGridColumnName(data[i].InvoiceKey) + '", dir:"' + data[i].SortOrder + '"},';
                                textAreaString += data[i].InvoiceText + ": " + data[i].SortOrder + ",";
                                xmlString += '<field seq="' + sequence + '" order="' + data[i].SortOrder + '" id="' + data[i].InvoiceKey + '">' + data[i].InvoiceText + '</field>';
                            }
                        }
                        xmlString = xmlString + '</sort-order>';
                        $scope.searchSelectedValues.sortOrder = xmlString;

                        if (result.divisions.length > 0) {
                            $scope.searchSelectedValues.divisions = parseJSONVal(result.divisions);
                            var divmultiselect = $("#divisionitems").data("kendoMultiSelect");
                            divmultiselect.value($scope.searchSelectedValues.divisions);
                            isDefaultSearch = false;
                        }

                        if (result.firms.length > 0) {
                            $scope.searchSelectedValues.listFirms = parseJSONVal(result.firms);
                            isDefaultSearch = false;

                            if (!jQuery.isEmptyObject($scope.searchSelectedValues.listFirms)) {
                                var test = "";
                                for (var i in $scope.searchSelectedValues.listFirms) {
                                    test = $scope.searchSelectedValues.listFirms[i];
                                    checkedIds[test] = true;
                                }

                                var ds = $("#firmsgrid").data("kendoGrid").dataSource;
                                var filter = { logic: "or", filters: [] };
                                for (var i in $scope.searchSelectedValues.listFirms) {
                                    filter.filters.push({ field: "FirmId", operator: "eq", value: $scope.searchSelectedValues.listFirms[i] });
                                }
                                ds.filter(filter);
                            }
                        }

                        if (result.divisionOffices.length > 0) {
                            $scope.searchSelectedValues.divisionOffices = parseJSONVal(result.divisionOffices);
                            var DivisionOfficemultiselect = $("#DivisionOfficeitems").data("kendoMultiSelect");
                            DivisionOfficemultiselect.value($scope.searchSelectedValues.divisionOffices);
                            isDefaultSearch = false;
                        }

                        if (result.phases.length > 0) {
                            $scope.searchSelectedValues.phases = parseJSONVal(result.phases);
                            var PhaseitemsMultiselect = $("#phaseitems").data("kendoMultiSelect");
                            PhaseitemsMultiselect.value($scope.searchSelectedValues.phases);
                            isDefaultSearch = false;
                        }

                        $scope.searchSelectedValues.sortOrder = xmlString;
                        dateRange = result.FilterDates;
                        if (dateRange.length != 0) {
                            isDefaultSearch = false;
                            $.each(dateRange, function (index, item) {
                                if (item.DateKey == 'receipt_dt') {
                                    kendo.toString(item.FromDate, "MM/dd/yyyy");
                                    $('#receiptFrom')[0].value = kendo.toString(item.FromDate, "MM/dd/yyyy");
                                    $('#receiptTo')[0].value = kendo.toString(item.ToDate, "MM/dd/yyyy");
                                }
                                else if (item.DateKey == 'invoice_dt') {
                                    $('#invoiceFrom')[0].value = kendo.toString(item.FromDate, "MM/dd/yyyy");
                                    $('#invoiceTo')[0].value = kendo.toString(item.ToDate, "MM/dd/yyyy");
                                }
                                else if (item.DateKey == 'fin_dt') {
                                    $('#FinalizationFrom')[0].value = kendo.toString(item.FromDate, "MM/dd/yyyy");
                                    $('#FinalizationTo')[0].value = kendo.toString(item.ToDate, "MM/dd/yyyy");
                                }
                            });
                        }

                        if (result.DataFieldValues.dataValue !== null && result.DataFieldValues.dataValue !== '' && result.DataFieldValues.dataValue.length > 0) {
                            isDefaultSearch = false;
                        }

                        if (isDefaultSearch)
                            $("#filterSortFin").css("background-color", "transparent");
                        else
                            $("#filterSortFin").attr('style', 'background-color: red !important');

                        dataValues = result.DataFieldValues;
                        var ddvalue = dataValues.dataField;
                        var keepGoing = true;
                        angular.forEach($scope.searchedInvoiceFilters, function (value, key) {
                            if (keepGoing) {
                                if (value.id == dataValues.dataField) {
                                    ddvalue = value.id;
                                    keepGoing = false;
                                }
                                else
                                    ddvalue = null;
                            }
                        });

                        var comboSelect = $('#listDataitem').data("kendoComboBox");
                        if (ddvalue != null) {
                            comboSelect.value(ddvalue);
                            $scope.filterType = dataValues.Comparison;
                            if (ddvalue === "invoice_id" || ddvalue === "matter_id") {
                                $scope.IsNumeric = true;
                            }
                            $("#txtDataitem")[0].value = dataValues.dataValue.replace("''","'");
                        }

                        localStorageService.add("invoiceSortList", JSON.stringify(jsonString));
                        localStorageService.add("invoiceSortListForTextArea", textAreaString);
                        localStorageService.add("invoiceSortXml", xmlString);
                        $scope.onInvoiceSortClose();
                    }
                });
            }

            $('.vwpanel-close').click(function (e) {
                $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");
            });

            $scope.checkSliderURLUpdate = function () {
                $scope.updateTime = Date.now();
            }

            $scope.navigateToContentTemplate = function () {
                if ($scope.currentPanelId == "OriginalInvoice")
                    localStorageService.add("HomeViewInv", "HomeViewInv");
                if ($scope.currentPanelId != undefined && $scope.currentPanelId != 'Return') {
                    return 'Views/Invoice/InvoicePhasesLineItems/' + $scope.currentPanelId + '.htm?updated=' + $scope.updateTime;
                }
            }

            $scope.InvoiceMenuClick = function (e) {
                $scope.titleforPrelimHeading = 'InvHome';
                $scope.PagePostBack = true;
                var _currentId = e.currentTarget.id;
                $scope.selectedMenu = _currentId;

                if ($scope.selectedMenu === "divBtnReturnToHomePage" || $scope.selectedMenu === "lfBtnReturnToHomePage") {
                    $scope.ShowHomeGrid = true;
                    
                } else
                    $(".vwpanel").removeClass("slideOutLeft hidden").addClass("slideInLeft");
                $scope.checkSliderURLUpdate();
                $scope.currentPanelId = getMenuId($scope.selectedMenu);
                $scope.currentPanelTitle = $("#" + _currentId).attr('title');
            }
            $scope.InvoiceGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Invoice Grid Export', 'InvoiceGrid'));
            $scope.gridData =
                        {
                            PageNumber: 1,
                            TotalRecordToFetch: $scope.InvoiceGridOptions.pageable.pageSize

                        };


            $scope.InvoiceGridOptions.autoBind = false;
            $scope.InvoiceGridOptions.selectable = "row";
            $scope.InvoiceGridOptions.change = onInvoiceGridRowSelect;

            $scope.InvoiceGridOptions.dataSource = new kendo.data.DataSource({
                transport: {
                    read: function (options) {
                        $scope.gridData.PageNumber = options.data.page;
                        $scope.gridData.TotalRecordToFetch = parseInt(options.data.pageSize);
                        var sort = $("#InvoiceGrid").data("kendoGrid").dataSource.sort();
                        $scope.gridData.SortColumn = $scope.GetGridSortColumn(sort);
                        $scope.gridData.sort = sort;
                        sortingOrderArr = [];
                        if ((typeof sort !== 'undefined') && (sort.length != 0)) {
                            $scope.gridData.direction = sort[0].dir;
                            $scope.gridData.field = sort[0].field;
                            sortingOrderArr = [{ Sequence: 1, SortOrder: sort[0].dir, InvoiceKey: $scope.GetGridFieldName(sort[0].field) }];

                            let textAreaString = "";

                            for (var i = 0; i < sort.length; i++) {
                                if (sort[i].dir !== null) {
                                    textAreaString += sort[i].field + ": " + sort[i].dir + ","; 
                                }
                            }

                            $("#txtSortitem")[0].value = textAreaString;
                        }

                        $.ajax({
                            url: commonInvoiceDataAPI,
                            data: $scope.GetSearchData(),
                            method: "POST",
                            async: true,
                            cache: false,
                            success: function (result) {
                                MultiInvoicesRowUid = [];
                                multipleInvoicesId = [];
                                localStorageService.remove("selectedinvoices");
                                localStorageService.remove("multipleInvoiceIds");
                                options.success(result);
                                if (result != undefined && result.length > 0) {
                                    applyFilter = 0;
                                }
                            }
                            , error: function (result) {
                                bootbox.alert({
                                    message: result.responseText,
                                    title: $scope.Labels.MsgTitle
                                });
                            }
                        });
                        DisableAllMenuIcons();
                    },
                },
                serverPaging: true,
                serverFiltering: true,
                pageSize: $scope.InvoiceGridOptions.pageable.pageSize,
                schema: {
                    model: {
                        fields: {
                            ReceivedDate: {
                                type: "date"
                            },

                            OriginalAmount: {
                                type: "number"
                            },
                            MatterName: {
                                type: "string"
                            },
                            MatterID: {
                                type: "number"
                            },
                            InvoiceID: {
                                type: "number"
                            },
                            ClaimNumber: {
                                type: "string"
                            },
                            FirmID: {
                                type: "number"
                            },
                            FirmInvoiceNumber: {
                                type: "string"
                            },
                            PhaseCd: {
                                type: "string"
                            },
                            InvoiceDate: { type: "date" },
                            CheckNumber: { type: "string" },
                            PaymentDate: { type: "date" },
                            Currency: { type: "string" },
                            Division: { type: "string" },
                            DivisionOffice: { type: "string" },
                            FirmOffice: { type: "string" },
                            NotInd: {
                                type: "string"
                            },
                            TotalRows: { type: "number" }
                        }
                    },
                    total: function (response) {
                        if (response != '') {
                            var totalrows = response[0].TotalRows;
                            if (totalrows == 0)
                                return 0;
                            else
                                return totalrows;
                        }
                        else
                            return 0;
                    }
                }
            });

            $scope.InvoiceGridOptions.columns = [
                {
                 filterable: false, template: $('#lockTemplate').html(), attributes: {
                        "class": "lockColWidth"
                    },
                    headerAttributes: {
                        "class": "lockColWidth"
                    }, width: "2%",
                },
                {
                field: "ReceivedDate",
                title: $scope.Labels.grdRecievedDate,
                attributes: {
                    "class": "textalignright"
                },
                headerAttributes: {
                    "class": "textalignright"
                },
                width: "5%",
                template: "#=(ReceivedDate== null) ? ' ' : kendo.toString(kendo.parseDate(ReceivedDate, 'yyyy-MM-dd'), 'MM/dd/yyyy') #"
            },

                {
                    field: "OriginalAmount",
                    title: $scope.Labels.grdInvoiceAmnt,
                    attributes: {
                        "class": "textalignright"
                    },
                    headerAttributes: {
                        "class": "textalignright"
                    },
                    format: "{0:c}",
                    width: "5%"
                },
                {
                    field: "MatterName",
                    title: $scope.Labels.grdMatterName,
                    attributes: { "class": "hasTooltip nowrap" },
                    width: "12%"
                },
                {
                    field: "MatterID",
                    title: $scope.Labels.grdMatterId,
                    attributes: {
                        "class": "textalignright"
                    },
                    headerAttributes: {
                        "class": "textalignright"
                    },
                    width: "4%"

                },
                { field: "Firm", title: $scope.Labels.grdFirm, width: "15%", attributes: { "class": "nowrap" }, },
                {
                    field: "InvoiceID",
                    title: $scope.Labels.grdInvoiceId,
                    attributes: {
                        "class": "textalignright"
                    },
                    headerAttributes: {
                        "class": "textalignright"
                    },
                    width: "4%"

                },
                {
                    field: "ClaimNumber",
                    title: $scope.Labels.grdClaimNo,
                    width: "6%"

                },
                {
                    field: "FirmInvoiceNumber",
                    title: $scope.Labels.grdFirmInvoiceNo,
                    width: "5%"

                },
                {
                    field: "PhaseCd",
                    title: $scope.Labels.grdPhase,
                    width: "4%",
                    template: function (record) {
                        if (record.Milestone == "FIN") {
                            if (record.NonPanelDivInd === 'Y')
                                return "FAR";
                            else if (record.NonPanelDivInd !== 'Y')
                                return "RECAP";
                        }
                        else
                            return record.PhaseCd
                    }
                },
                {
                    field: "InvoiceDate", width: "5%", title: $scope.Labels.grdInvoiceDate, template: "#= kendo.toString(kendo.parseDate(InvoiceDate, 'yyyy-MM-dd'), 'MM/dd/yyyy') #"
                },
                {
                    field: "CheckNumber", title: $scope.Labels.grdCheckNumber, attributes: {
                        "class": "textalignright"
                    },
                    width: "5%",
                    headerAttributes: {
                        "class": "textalignright"
                    }
                },
                {
                    field: "PaymentDate", title: $scope.Labels.grdPaymentDate, width: "5%"
                },
                { field: "Currency", title: $scope.Labels.grdCurrency, width: "4%" }
            ];

            $("#InvoiceGrid").kendoTooltip({
                filter: ".k-grid-content td.hasTooltip",
                position: "right",
                content: function (e) {
                    var dataItem = $("#InvoiceGrid").data("kendoGrid").dataItem(e.target.closest("tr"));
                    var content = "Firm Office: " + dataItem.FirmOffice + '<br/>';
                    content = content + "Division Office: " + dataItem.DivisionOffice + '<br/>';
                    content = content + "Office Division: " + dataItem.Division + '<br/>';
                    content = content + "Matter Name: " + dataItem.MatterName;
                    return content;
                }
            });

            $scope.searchedInvoiceFilters = [{
                id: "invoice_id",
                name: "Invoice Id"
            },
                {
                    id: "matter_id",
                    name: "Matter Id"
                },
                {
                    id: "claim_number",
                    name: "Claim Number"
                },
                {
                    id: "matter",
                    name: "Matter Name"
                },
                {
                    id: "firm_invoice_no",
                    name: "Firm Invoice Number"
                },
                {
                    id: "checked_out_by_employee_name",
                    name: "Locked By(Begin with First Name)"
                },
                {
                    id: "adjuster_full_name",
                    name: "Claim Rep Name"
                },
                {
                    id: "assigned_full_name",
                    name: "Assigned Auditor(Non-Panel Only)"
                },
                {
                    id: "related_matter_id",
                    name: "Case Level ID(Non-Panel Only)"
                }
            ];

            $scope.InvoiceGridOptions.dataBound = function (e) {
                if (typeof $('.exportMenuTarget-InvoiceGrid') === 'undefined' || $('.exportMenuTarget-InvoiceGrid').length === 0) {
                    commonLssService.CheckGrid('LSS Invoice Grid Export', 'InvoiceGrid');
                }
                commonLssService.lssgridDatabound('InvoiceGrid', e);
            };
            $("#listDataitem").kendoComboBox({
                dataSource: { data: $scope.searchedInvoiceFilters, sort: { field: 'name', dir: 'asc' } },
                dataTextField: "name",
                dataValueField: "id",
                change: function () {
                    fnRadioBtn(String($("#listDataitem").data("kendoComboBox").value()));
                }
            });
            $('#listDataitem').data("kendoComboBox").list.width("auto");
            $scope.listDivisionOptions = {
                dataTextField: "DivisionName",
                dataValueField: "DivisionId",
                valuePrimitive: true,
                autoClose: false,
                dataSource: new kendo.data.DataSource({
                    transport: {
                        read: function (options) {
                            options.success([]);
                        }
                    }
                })
            };

            $scope.listDivisionOfficesOptions = {
                dataTextField: "DivOfficeName",
                dataValueField: "DivOfficeId",
                valuePrimitive: true,
                autoClose: false,
                dataSource: new kendo.data.DataSource({
                    transport: {
                        read: function (options) {
                            options.success([]);
                        }
                    }
                })
            };

            $scope.listFirmsOptions = {
                dataTextField: "FirmName",
                dataValueField: "FirmId",
                valuePrimitive: true,
                autoClose: false,
                dataSource: new kendo.data.DataSource({
                    transport: {
                        read: function (options) {
                            options.success([]);
                        }
                    }
                })
            };


            var InvoiceFilterActualValues = commonLssService.getInvoiceFilterActualValues(localStorageService.get("invPhaseCode"));
            selectLoad(InvoiceFilterActualValues);
            $scope.InvoiceFilterSelectedValues();

            function checkInputs(elements) {
                elements.each(function () {
                    var element = $(this);
                    var input = element.children("input");

                    input.prop("checked", element.hasClass("k-state-selected"));
                });
            };

            $scope.loadInvoiceGrid = function () {
                if (!filterVisible) {
                    return;
                }
                $scope.ShowHomeGrid = false;
                RefreshInvoiceGrid();

                if ($scope.ExpandFilterInd == "N") {

                    $scope.closeFilter();
                }

                $('#divMenuBarPanel').find('button').prop('disabled', true); 
                $('#divMenuBarPanel').find('button').css('opacity', '.5');

                $('#divBtnReturnToHomePage').prop('disabled', false);
                $('#divBtnReturnToHomePage').css('opacity', '1');
                if ($('#lblInvoiceHomeTitle').length > 0) {
                    $('#lblInvoiceHomeTitle')[0].innerHTML = $scope.Labels.InvoiceHomeTitleSearch;
                }
            };

            $scope.CheckDocumentAttached = function (invoiceId) {
                var IsDocumentAttached;

                $.ajax({
                    url: CheckDocumentAttachedAPI,
                    data: {
                        iEnvId: localStorageService.get("userProfileData").EnvId,
                        iInvoiceId: invoiceId,
                    },
                    dataType: "json",
                    async: false,
                    success: function (result) {
                        IsDocumentAttached = result;

                    },
                    fail: function (result) {

                    }

                });

                return IsDocumentAttached;
            };

            function RefreshInvoiceGrid() {

                commonLssService.SetColumnOrderFromCriteria('InvoiceGrid');
                $scope.InvoiceGridOptions.dataSource.page(1);
            }

            $scope.clearFilter = function () {
                $("#filterSortFin").css("background-color", "transparent");
                if ($('#lblInvoiceHomeTitle').length > 0) {
                    $('#lblInvoiceHomeTitle')[0].innerHTML = $scope.Labels.InvoiceHomeTitle;
                }
                if (typeof $scope.searchSelectedValues !== 'undefined') {
                    $scope.searchSelectedValues.divisions = [];
                    $('#divisionHeader').prop("checked", false);
                    $('#divisionitems_listbox').find("li").each(function () {
                        if ($(this).find("input").is(":checked") == true)
                            $(this).find("input").trigger("click");
                    });
                    $scope.searchSelectedValues.divisionOffices = [];
                    $('#DivisionOfficeHeader').prop("checked", false);
                    $('#DivisionOfficeitems_listbox').find("li").each(function () {
                        if ($(this).find("input").is(":checked") == true)
                            $(this).find("input").trigger("click");
                    });
                    $scope.searchSelectedValues.divisionOfficeStates = [];
                    $scope.searchSelectedValues.firmOfficeStates = [];
                    $scope.searchSelectedValues.listFirms = [];
                    checkedIds = {};
                    $('.k-checkbox').each(function (idx, item) {
                        if ($(item).closest('tr').is('.k-state-selected')) {
                            $(item).click();
                        }
                    });

                    if ($('#header-chb')[0].checked) {
                        $('#header-chb')[0].click();
                    }

                    $('#phaseHeader').prop("checked", false);
                    $('#phaseitems_listbox').find("li").each(function () {
                        if ($(this).find("input").is(":checked") == true)
                            $(this).find("input").trigger("click");
                    });

                    $scope.searchSelectedValues.sortOrder = "";
                    $scope.clearSortFilter();

                    $scope.searchSelectedValues.groupBy = [];

                    $scope.searchSelectedValues.sortBy = [];


                }

                $('#receiptFrom').data('kendoDatePicker').value("");
                $('#receiptTo').data('kendoDatePicker').value("");
                $('#invoiceFrom').data('kendoDatePicker').value("");
                $('#invoiceTo').data('kendoDatePicker').value("");
                $('#FinalizationFrom').data('kendoDatePicker').value("");
                $('#FinalizationTo').data('kendoDatePicker').value("");

                $('#receiptFrom').data('kendoDatePicker').min(new Date(1900, 02, 01));
                $('#receiptFrom').data('kendoDatePicker').max(new Date(2099, 12, 31));
                $('#receiptTo').data('kendoDatePicker').min(new Date(1900, 02, 01));
                $('#receiptTo').data('kendoDatePicker').max(new Date(2099, 12, 31));

                $('#invoiceFrom').data('kendoDatePicker').min(new Date(1900, 02, 01));
                $('#invoiceFrom').data('kendoDatePicker').max(new Date(2099, 12, 31));
                $('#invoiceTo').data('kendoDatePicker').min(new Date(1900, 02, 01));
                $('#invoiceTo').data('kendoDatePicker').max(new Date(2099, 12, 31));

                $('#FinalizationFrom').data('kendoDatePicker').min(new Date(1900, 02, 01));
                $('#FinalizationFrom').data('kendoDatePicker').max(new Date(2099, 12, 31));
                $('#FinalizationTo').data('kendoDatePicker').min(new Date(1900, 02, 01));
                $('#FinalizationTo').data('kendoDatePicker').max(new Date(2099, 12, 31));

                $("#txtDataitem")[0].value = "";

                $("#rdBegin").prop("checked", false);
                $("#rdContain").prop("checked", false);
                $("#rdExact").prop("checked", false);
                $("#txtDataitem").attr("disabled", true);

                var comboSelect = $('#listDataitem').data("kendoComboBox");
                comboSelect.value([]);


                applyFilter = 1;


                if ($scope.ExpandFilterInd == "N") {

                    $scope.closeFilter();
                }
            }
            $scope.receiptToOptions = {
                change: function () {
                    $scope.toDateChange('receipt');
                }
            };
            $scope.receiptFromOptions = {
                change: function () {
                    $scope.fromDateChange('receipt');
                }
            };

            $scope.invoiceFromOptions = {
                change: function () {
                    $scope.fromDateChange('invoice');
                }
            };

            $scope.invoiceToOptions = {
                change: function () {
                    $scope.toDateChange('invoice');
                }
            };

            $scope.finalizationFromOptions = {
                change: function () {
                    $scope.fromDateChange('Finalization');
                }
            };

            $scope.finalizationToOptions = {
                change: function () {
                    $scope.toDateChange('Finalization');
                }
            };


            $scope.toDateChange = function (id) {
                var from = $('#' + id + 'From').data('kendoDatePicker');
                var to = $('#' + id + 'To').data('kendoDatePicker');
                var fromDate = from.value();
                var toDate = to.value();

                if (toDate) {
                    toDate = new Date(toDate);
                    toDate.setDate(toDate.getDate());
                    from.max(toDate);
                } else if (fromDate) {
                    to.min(new Date(fromDate));
                } else {
                    toDate = new Date();
                    from.max(toDate);
                    to.min(toDate);
                }
            };
            $scope.fromDateChange = function (id) {
                var from = $('#' + id + 'From').data('kendoDatePicker');
                var to = $('#' + id + 'To').data('kendoDatePicker');
                var fromDate = from.value();
                var toDate = to.value();

                if (fromDate) {
                    fromDate = new Date(fromDate);
                    fromDate.setDate(fromDate.getDate());
                    to.min(fromDate);
                } else if (toDate) {
                    from.max(new Date(toDate));
                } else {
                    toDate = new Date();
                    from.max(toDate);
                    to.min(toDate);
                }
            };

            if ($scope.CompanyTypeCode == "L") {

                $scope.LawFirmHomeSubmissionGridSource = new kendo.data.DataSource({
                    transport: {
                        read: function (options) {
                            $.ajax({
                                url: getInvoiceFirmSummaryDataAPI,
                                dataType: "json", async: true,
                                cache: false,
                                success: function (result) {
                                    options.success(result.SubmissionInfo);

                                }
                            });

                        }
                    },
                    pageSize: $scope.LFHomeSubmissionGridOptions.pageable.pageSize,
                    schema: {
                        model: {
                            id: "InvoiceID",
                            fields: {
                                FirmInvoiceNo: {
                                    editable: false,
                                    nullable: false
                                },
                                InvoiceDate: {
                                    editable: false,
                                    nullable: false,
                                    type: "date"
                                },
                                ReceivedDate: {
                                    editable: false,
                                    nullable: false,
                                    type: "date"
                                },
                                InvoiceAmount: {
                                    editable: false,
                                    nullable: false,
                                    type: "number"
                                },
                                FileName: {
                                    editable: false,
                                    nullable: true
                                },
                                MatterName: {
                                    editable: false,
                                    nullable: false
                                },
                                MatterID: {
                                    editable: false,
                                    nullable: false,
                                    type: "number"
                                },
                                InvoiceID: {
                                    editable: false,
                                    nullable: false,
                                    type: "number"
                                },
                                ClaimNo: {
                                    editable: false,
                                    nullable: false,
                                    type: "number"
                                },
                                Phase: {
                                    editable: false,
                                    nullable: false
                                }
                            }
                        }
                    }
                });

                $scope.LFHomeSubmissionGridOptions.dataSource = $scope.LawFirmHomeSubmissionGridSource;
                $scope.LFHomeSubmissionGridOptions.autoBind = true;

                $scope.LFHomeSubmissionGridOptions.columns = [{
                    field: "FileName",
                    title: $scope.Labels.grdFileName
                },
                    {
                        field: "FirmInvoiceNo",
                        title: $scope.Labels.grdFirmInvoiceNo,
                        attributes: {
                            "class": "textalignright"
                        },
                        headerAttributes: {
                            "class": "textalignright"
                        }

                    },
                    {
                        field: "InvoiceDate",
                        title: $scope.Labels.grdInvoiceDate,
                        template: "#=(InvoiceDate== null) ? ' ' : kendo.toString(kendo.parseDate(InvoiceDate, 'yyyy-MM-dd'), 'MM/dd/yyyy') #",
                        attributes: {
                            "class": "textalignright"
                        },
                        headerAttributes: {
                            "class": "textalignright"
                        }

                    },
                    {
                        field: "ReceivedDate",
                        title: $scope.Labels.grdRecievedDate,
                        template: "#=(ReceivedDate== null) ? ' ' : kendo.toString(kendo.parseDate(ReceivedDate, 'yyyy-MM-dd'), 'MM/dd/yyyy') #",
                        attributes: {
                            "class": "textalignright"
                        },
                        headerAttributes: {
                            "class": "textalignright"
                        }

                    },
                    {
                        field: "InvoiceAmount",
                        title: $scope.Labels.grdInvoiceAmnt,
                        attributes: {
                            "class": "textalignright"
                        },
                        headerAttributes: {
                            "class": "textalignright"
                        },

                        format: "{0:c}"
                    },
                    {
                        field: "MatterName",
                        title: $scope.Labels.grdMatterName
                    },
                    {
                        field: "MatterID",
                        title: $scope.Labels.grdMatterId,
                        attributes: {
                            "class": "textalignright"
                        },
                        headerAttributes: {
                            "class": "textalignright"
                        },

                        filterable: { ui: function (element) { element.kendoNumericTextBox({ format: "#" }); } }
                    },
                    {
                        field: "InvoiceID",
                        title: $scope.Labels.grdInvoiceId,
                        attributes: {
                            "class": "textalignright"
                        },
                        headerAttributes: {
                            "class": "textalignright"
                        }

                    },
                    {
                        field: "ClaimNo",
                        title: $scope.Labels.grdClaimNo,
                        attributes: {
                            "class": "textalignright"
                        },
                        headerAttributes: {
                            "class": "textalignright"
                        }

                    },
                    {
                        field: "Phase",
                        title: $scope.Labels.grdPhase
                    }
                ]

                $scope.LawFirmHomeApprovalGridSource = new kendo.data.DataSource({
                    transport: {
                        read: function (options) {
                            $.ajax({
                                url: getInvoiceFirmSummaryDataAPI,
                                dataType: "json", async: true,
                                cache: false,
                                success: function (result) {
                                    options.success(result.ReviewInfo);

                                }
                            });



                        }
                    },
                    pageSize: $scope.LFHomeApprovalGridOptions.pageable.pageSize,
                    schema: {
                        model: {
                            id: "InvoiceID",
                            fields: {
                                FirmInvoiceNo: {
                                    editable: false,
                                    nullable: false
                                },
                                InvoiceDate: {
                                    editable: false,
                                    nullable: false,
                                    type: "date"
                                },
                                ReceivedDate: {
                                    editable: false,
                                    nullable: false,
                                    type: "date"
                                },
                                InvoiceAmount: {
                                    editable: false,
                                    nullable: false,
                                    type: "number"
                                },
                                FileName: {
                                    editable: false,
                                    nullable: true
                                },
                                MatterName: {
                                    editable: false,
                                    nullable: false
                                },
                                MatterID: {
                                    editable: false,
                                    nullable: false,
                                    type: "number"
                                },
                                InvoiceID: {
                                    editable: false,
                                    nullable: false,
                                    type: "number"
                                },
                                ClaimNo: {
                                    editable: false,
                                    nullable: false,
                                    type: "number"
                                },
                                Phase: {
                                    editable: false,
                                    nullable: false
                                }
                            }
                        }
                    }
                });

                $scope.LFHomeApprovalGridOptions.dataSource = $scope.LawFirmHomeApprovalGridSource;
                $scope.LFHomeApprovalGridOptions.autoBind = true;

                $scope.LFHomeApprovalGridOptions.columns = [

                   {
                     filterable: false, template: $('#lockTemplate').html(), attributes: {
                           "class": "lockColWidth"
                       },
                       headerAttributes: {
                           "class": "lockColWidth"
                       }, width: "25px"
                   },
                    {
                    field: "FirmInvoiceNo",
                    title: $scope.Labels.grdFirmInvoiceNo
                },
                    {
                        field: "InvoiceDate",
                        title: $scope.Labels.grdInvoiceDate,
                        template: "#=(InvoiceDate== null) ? ' ' : kendo.toString(kendo.parseDate(InvoiceDate, 'yyyy-MM-dd'), 'MM/dd/yyyy') #",
                        attributes: {
                            "class": "textalignright"
                        },
                        headerAttributes: {
                            "class": "textalignright"
                        },

                        minScreenWidth: mobileWidth
                    },
                    {
                        field: "ReceivedDate",
                        title: $scope.Labels.grdRecievedDate,
                        attributes: {
                            "class": "textalignright"
                        },
                        headerAttributes: {
                            "class": "textalignright"
                        },

                        template: "#=(ReceivedDate== null) ? ' ' : kendo.toString(kendo.parseDate(ReceivedDate, 'yyyy-MM-dd'), 'MM/dd/yyyy') #"
                    },
                    {
                        field: "InvoiceAmount",
                        title: $scope.Labels.grdInvoiceAmnt,
                        attributes: {
                            "class": "textalignright"
                        },
                        headerAttributes: {
                            "class": "textalignright"
                        },

                        format: "{0:c}"
                    },
                    {
                        field: "MatterName",
                        title: $scope.Labels.grdMatterName, minScreenWidth: mobileWidth
                    },
                    {
                        field: "MatterID",
                        title: $scope.Labels.grdMatterId,
                        attributes: {
                            "class": "textalignright"
                        },
                        headerAttributes: {
                            "class": "textalignright"
                        }

                    },
                    {
                        field: "InvoiceID",
                        title: $scope.Labels.grdInvoiceId,
                        attributes: {
                            "class": "textalignright"
                        },
                        headerAttributes: {
                            "class": "textalignright"
                        }

                    },
                    {
                        field: "ClaimNo",
                        title: $scope.Labels.grdClaimNo, minScreenWidth: mobileWidth,
                        attributes: {
                            "class": "textalignright"
                        },
                        headerAttributes: {
                            "class": "textalignright"
                        }

                    },
                    {
                        field: "Phase",
                        title: $scope.Labels.grdPhase
                    }
                ]
            }

            $scope.DivisionHomeGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Division Home Grid Export', 'DivisionHomeGrid'));
            var gridElement = $("#DivisionHomeGrid");

            $scope.loadInvoiceSummaryData = new kendo.data.DataSource({
                transport: {
                    read: function (options) {
                        kendo.ui.progress(gridElement, true);
                        $http({
                            method: 'GET',
                            cache: false,
                            async: true,
                            url: getInvoiceSummaryDataAPI,
                            dataType: "json",
                        }).success(function (data) {
                            kendo.ui.progress(gridElement, false);
                            commonLssService.SetColumnOrderFromCriteria('DivisionHomeGrid');
                            options.success(data);
                        }).error(function (data) {
                            kendo.ui.progress(gridElement, false);
                            options.error(data);
                        });
                    }
                },
                group: [{
                    field: "PhaseName",
                    aggregates: [{
                        field: "InvoiceCount",
                        aggregate: "sum"
                    },
                        {
                            field: "FirmSumAmount",
                            aggregate: "sum"
                        },
                        {
                            field: "FirmName",
                            aggregate: "count"
                        }
                    ]
                },
                    {
                        field: "DivisionName",
                        aggregates: [{
                            field: "InvoiceCount",
                            aggregate: "sum"
                        },
                            {
                                field: "FirmSumAmount",
                                aggregate: "sum"
                            },
                            {
                                field: "FirmName",
                                aggregate: "count"
                            }
                        ]
                    },
                    {
                        field: "DivisionOfficeName",
                        aggregates: [{
                            field: "InvoiceCount",
                            aggregate: "sum"
                        },
                            {
                                field: "FirmSumAmount",
                                aggregate: "sum"
                            },
                            {
                                field: "FirmName",
                                aggregate: "count"
                            }
                        ]
                    }
                ],
                aggregate: [{
                    field: "InvoiceCount",
                    aggregate: "sum"
                },
                    {
                        field: "FirmSumAmount",
                        aggregate: "sum"
                    },
                    {
                        field: "FirmName",
                        aggregate: "count"
                    }
                ],
                schema: {
                    model: {
                        id: "DivisionId",
                        fields: {
                            PhaseName: {
                                editable: false,
                                nullable: false
                            },
                            DivisionId: {
                                editable: false,
                                nullable: false
                            },
                            DivisionName: {
                                editable: false,
                                nullable: false
                            },
                            DivisionOfficeId: {
                                editable: false,
                                nullable: false
                            },
                            DivisionOfficeName: {
                                editable: false,
                                nullable: false
                            },
                            FirmName: {
                                editable: false,
                                nullable: false
                            },
                            InvoiceCount: {
                                type: "number",
                                editable: false,
                                nullable: false
                            },
                            FirmSumAmount: {
                                type: "number",
                                editable: true,
                                nullable: true
                            }
                        }
                    }
                }
            });

            $scope.ShowPhaseHomePage = function ($event) {
                $event.preventDefault();

                var url = 'Invoice/InvoicePhasesHome';
                switch ($event.currentTarget.firstChild.data) {
                    case 'Analysis':
                        localStorageService.add("invPhaseCode", "ANA");
                        break;
                    case 'QA Review':
                    case 'QA Review Non Panel':
                        localStorageService.add("invPhaseCode", "RVW");
                        break;
                    case 'Resolution':
                        localStorageService.add("invPhaseCode", "RES");
                        break;
                    case 'Finalization':
                        localStorageService.add("invPhaseCode", "FIN");
                        break;
                    case 'Reconsideration':
                    case 'In Reconsideration':
                        localStorageService.add("invPhaseCode", "IRE");
                        break;
                }

                redirectToUrl(returnFullUrl(url), false);
            }

            $scope.DivisionHomeGridOptions.dataSource = $scope.loadInvoiceSummaryData;
            $scope.DivisionHomeGridOptions.autoBind = false;
            $scope.DivisionHomeGridOptions.pageable = false;
            $scope.DivisionHomeGridOptions.dataSource.read();
            

            $scope.DivisionHomeGridOptions.dataBinding = function (e) { // In Kendo grid, it seems like, custom groupFooterTemplate feature is not available for Multilevel grouping.
                for (var i = 0; i < e.items.length; i++) {
                    if (typeof e.items[i].aggregates !== 'undefined' && typeof e.items[i].aggregates.FirmName !== 'undefined') {
                        e.items[i].aggregates.FirmName["phaseLevelGroup"] = true;
                        e.items[i].aggregates.FirmName["groupPhaseName"] = e.items[i].value;
                        for (var j = 0; j < e.items[i].items.length; j++) {
                            if (typeof e.items[i].items[j].aggregates !== 'undefined' && typeof e.items[i].items[j].aggregates.FirmName !== 'undefined') {
                                e.items[i].items[j].aggregates.FirmName["divisionLevelGroup"] = true;
                                for (var k = 0; k < e.items[i].items[j].items.length; k++) {
                                    if (typeof e.items[i].items[j].items[k].aggregates !== 'undefined' && typeof e.items[i].items[j].items[k].aggregates.FirmName !== 'undefined') {
                                        e.items[i].items[j].items[k].aggregates.FirmName["officeLevelGroup"] = true;
                                    }
                                }
                            }
                        }
                    }
                }
            };

            $scope.DivisionHomeGridOptions.columns = [{
                field: "PhaseName",
                title: $scope.Labels.grdColPhaseName,
                hidden: true,
                groupHeaderTemplate: '<a href="##" ng-click="ShowPhaseHomePage($event)" style="font-size: large; color: darkred; text-decoration: underline;">#=value#</a>'
            },
                {
                    field: "DivisionName",
                    title: $scope.Labels.grdColDivisionName
                },
                {
                    field: "DivisionOfficeName",
                    title: $scope.Labels.grdColDivisionOfficeName
                },
                {
                    field: "FirmName",
                    title: $scope.Labels.grdColFirmName,
                    aggregates: ["count"],
                    footerTemplate: '<div style="text-align: right;">' + $scope.Labels.lblInvHmTotGrand + '</div>',
                    groupFooterTemplate: function (data) {
                        var groupFooterLabel;
                        if (data.FirmName && data.FirmName.officeLevelGroup)
                            groupFooterLabel = "<div style='text-align: right;'>" + $scope.Labels.lblInvHmTotInvForOff + " </div>";
                        else if (data.FirmName && data.FirmName.divisionLevelGroup)
                            groupFooterLabel = "<div style='text-align: right;'>" + $scope.Labels.lblInvHmTotInvForDiv + " </div>";
                        else if (data.FirmName && data.FirmName.phaseLevelGroup)
                            groupFooterLabel = "<div style='text-align: right;'>" + $scope.Labels.lblInvHmTotInvFor + " " + data.FirmName.groupPhaseName + ": </div>";
                        else
                            groupFooterLabel = "<div style='text-align: right;'>" + $scope.Labels.lblInvHmTot + " </div>";
                        return groupFooterLabel;
                    }
                },
                {
                    field: "InvoiceCount",
                    title: $scope.Labels.grdColInvoiceCount,
                    aggregates: ["sum"],
                    footerTemplate: "#=sum#",
                    groupFooterTemplate: "#=sum#"
                },
                {
                    field: "FirmSumAmount",
                    title: $scope.Labels.grdColFirmSumAmount,
                    format: "{0:c}",
                    aggregates: ["sum"],
                    footerTemplate: "#=kendo.toString(sum, 'C')#",
                    groupFooterTemplate: "#=kendo.toString(sum, 'C')#"
                }
            ];

            $scope.DivisionHomeGridOptions.dataBound = function (e) {
                if ($scope.InitialFlag) {
                    $('.k-grouping-header').hide();
                    commonLssService.isGroupingShowed = false;
                    $scope.InitialFlag = false;
                }

                if ($scope.ExpandFilterInd == "N") {

                    $scope.closeFilter();
                }
                commonLssService.lssgridDatabound('DivisionHomeGrid', e);
            };

        }

        $scope.GetGridSortColumn = function (data) {
            if (data) {
                if (data.length != 0) {
                    switch (data[0].field) {
                        case "ReceivedDate":
                            gridsortColumn = "receipt_dt" + " " + data[0].dir;
                            break;
                        case "OriginalAmount":
                            gridsortColumn = "original_amt" + " " + data[0].dir;
                            break;
                        case "MatterName":
                            gridsortColumn = "matter" + " " + data[0].dir;
                            break;
                        case "MatterID":
                            gridsortColumn = "matter_id" + " " + data[0].dir;
                            break;
                        case "InvoiceID":
                            gridsortColumn = "invoice_id" + " " + data[0].dir;
                            break;
                        case "ClaimNumber":
                            gridsortColumn = "claim_number" + " " + data[0].dir;
                            break;
                        case "InvoiceNo":
                            gridsortColumn = "firm_invoice_no" + " " + data[0].dir;
                            break;
                        case "FirmID":
                            gridsortColumn = "firm_id" + " " + data[0].dir;
                            break;
                        case "FirmInvoiceNumber":
                            gridsortColumn = "firm_invoice_no" + " " + data[0].dir;
                            break;
                        case "PhaseCd":
                            gridsortColumn = "phase_cd" + " " + data[0].dir;
                            break;
                        case "InvoiceDate":
                            gridsortColumn = "invoice_date" + " " + data[0].dir;
                            break;
                        case "CheckNumber":
                            gridsortColumn = "check_number" + " " + data[0].dir;
                            break;
                        case "PaymentDate":
                            gridsortColumn = "payment_dt" + " " + data[0].dir;
                            break;
                        case "Currency":
                            gridsortColumn = "currency_cd" + " " + data[0].dir;
                            break;
                        case "Division":
                            gridsortColumn = "division" + " " + data[0].dir;
                            break;
                        case "DivisionOffice":
                            gridsortColumn = "division_office" + " " + data[0].dir;
                            break;
                        case "FirmOffice":
                            gridsortColumn = "firm_office" + " " + data[0].dir;
                            break;
                        case "Firm":
                            gridsortColumn = "firm" + " " + data[0].dir;
                            break;
                    }
                }
                else {
                    gridsortColumn = "";
                }
            }
            else {
                gridsortColumn = "";
            }
            if (gridsortColumn !== "" && gridsortColumn.indexOf('ORDER BY ') == -1) {
                gridsortColumn = 'ORDER BY ' + gridsortColumn;
            }
            return gridsortColumn;
        };
    });

    $scope.closeFilter = function () {
        $("#wrapper").addClass("toggled");
        filterVisible = false;
    };

    $scope.toggleFilter = function () {
        $("#wrapper").toggleClass("toggled");
        filterVisible = !filterVisible;
    };

    $scope.GridSortData = [
               {
                   key: "BaseAmount", Value: "base_amount"
               },
               {
                   key: "FirmInvoiceNo", Value: "firm_invoice_no"
               },
               {
                   key: "Division", Value: "Division"
               },
               {
                   key: "InvoiceID", Value: "invoice_id"
               },
               {
                   key: "InvoiceDate", Value: "invoice_date"
               },
               {
                   key: "Firm", Value: "Firm"
               },
               {
                   key: "TotLineItems", Value: "total_line_items"
               },
               {
                   key: "MatterName", Value: "matter"
               },
                {
                    key: "AdjFullName", Value: "adjuster_full_name"
                },
               {
                   key: "ReceiptDate", Value: "receipt_date"
               },
               {
                   key: "LineBussCode", Value: "line_of_business_cd"
               },
               {
                   key: "MatterID", Value: "matter_id"
               },
               {
                   key: "ClaimNo", Value: "claim_number"
               },
               {
                   key: "NoDays", Value: "no_days"
               },
               {
                   key: "CurrencyCd", Value: "currency_cd"
               },
               {
                   key: "MStatus", Value: "MStatus"
               },
               {
                   key: "CheckedOutName", Value: "CheckedOutName"
               }
    ];

}]);
