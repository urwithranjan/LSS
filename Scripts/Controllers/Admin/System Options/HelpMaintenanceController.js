lssMvcApp.controllerProvider.register("HelpMaintCtrl", ['$scope', 'commonLssService', '$http', '$state', '$filter', function ($scope, commonLssService, $http, $state, $filter) {
    updateTokens();
    $scope.Labels = commonLssService.getCurrentLabels();
    commonLssService.setTitle("Timekeeper Rate Appproval Rules");
    var Env = localStorageService.get("userProfileData").EnvId;
    var preventAction = false;
    var statusData = [{ text: 'Active', value: 'A' }, { text: 'Inactive', value: 'D' }];
    var catData = [{ text: 'Help_LSS', value: 'Help_LSS' }, { text: 'Help_Manual', value: 'Help_Manual' }, { text: 'Training', value: 'Training' }];
    $scope.helpMaintGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Help Maintenance Grid Export', 'helpMaintGrid'));
   
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.LoadHelpMaintGrid = new kendo.data.DataSource({
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return {
                        models: kendo.stringify(options.models)
                    };
                }
            },

            read: function (options) {
                $.ajax({
                    url: getHelpMaintAPI,
                    dataType: "json",
                    data: {
                        envId: Env,
                    },
                    cache: false,
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {
                    }
                });
            },

            create: function (options) {
                preventAction = false;
                insertUpdDelHelpMaint('I', options, 0);
            },

            update: function (options) {
                preventAction = false;
                insertUpdDelHelpMaint('U', options, options.data.DOC_ID);
            }
        },
        schema: {
            model: {
                id: "DOC_ID",
                fields: {
                    POSITION: { type: "string", validation: { maxlength: ValidateField } },
                    title: { type: "string", validation: { maxlengthTitle: ValidateFieldTitle } },
                    doc_path: { type: "string", validation: { maxlengthDocPath: ValidateFieldDocPath } }
                }
            }
        },

        pageSize: $scope.helpMaintGridOptions.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.helpMaintGridOptions.columns = [
        { template: "<button kendo-button ng-click='viewPermissions(#=DOC_ID#)' id='viewPermissionsID' class='k-button' ng-cloak title=" + "View Permissions" + "><i class='kendobuttonfade mdi mdi-account-key mdi-24px'></i></button>" },
        { field: "DOC_ID", title: "DOC_ID", hidden: true, menu: false },
        { field: "title", title: $scope.Labels.HMTE_GrdColTitle},
        { field: "POSITION", attributes: { "class": "textalignright" }, title: "Position" },
        { field: "doc_path", title: $scope.Labels.HMTE_DocumentPath},
        { field: "status", title: $scope.Labels.HMTE_Status, hidden: true, menu: false},
        { field: "STATUS_DESC", title: $scope.Labels.HMTE_Status, editor: statusEditor},
        { field: "category", title: $scope.Labels.HMTE_GrdColCategory, editor: catEditor },
    { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { name: "Delete", text: "", imageClass: "k-icon k-delete", click: deleteItem }] },
    ];

    $scope.helpMaintGridOptions.edit = function (e) {
        if (e.model.isNew() == true) {
            e.container.find(" button[id='viewPermissionsID']").attr('style', 'display:none');
        }
        else {
            $scope.statusCd = e.model.status;
            $scope.catCd = e.model.category;
        }
        preventAction = true;
    }

    $scope.helpMaintGridOptions.cancel = function (e) {
        preventAction = false;
    }

    $scope.helpMaintGridOptions.dataBound = function (e) {
        commonLssService.CheckGrid('LSS Help Maintenance Grid Export', 'helpMaintGrid');
        preventAction = false;
    }

    function deleteItem(e) {
        if (e)
            e.preventDefault();

        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.HMTE_Delete,
            title: $scope.Labels.AlertMsg,
            buttons: {
                Yes: {
                    label: $scope.Labels.Yes,
                    callback: function () {
                        $.ajax({
                            url: insertUpdDelHelpMaintAPI,
                            data: {
                                envId: Env,
                                operation: 'D',
                                title: 'D',
                                docPath: 'D',
                                status: 'D',
                                category: 'D',
                                docID: dataItem.DOC_ID,
                                POSITION: 0,
                                lastUpdatedBy: localStorageService.get("userProfileData").EmployeeId
                            },

                            async: false,
                            cache: false,
                            success: function (result) {
                                if (result == "true") {
                                    var grid = $("#helpMaintGrid").data("kendoGrid");
                                    grid.dataSource.read();
                                }
                                else {
                                    console.log(result);
                                }
                            },
                            error: function (result) {

                            }
                        });
                    }
                },
                No: {
                    label: $scope.Labels.No,
                    callback: function () {

                    }
                }
            }
        });
    }

    $scope.helpMaintGridOptions.dataSource = $scope.LoadHelpMaintGrid;
    $scope.helpMaintGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.helpMaintGridOptions.autoBind = true;
    $scope.helpMaintGridOptions.editable = { mode: 'inline' };

    $scope.viewPermissions = function (DocId) {
        if (!(typeof (DocId) === 'undefined')) {
            commonLssService.LetterPanelId = 'HelpMaintPermissions';
            commonLssService.SysName = "Help Maintenance";
            commonLssService.setLetterFormatState({ DocumnentID: DocId, _envid: Env });
        }
    }

    function statusEditor(container, options) {
        $('<input id="ddlStatus" required name="' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                dataTextField: "text",
                dataValueField: "value",
                autoBind: true,
                dataSource: statusData,
                dataBound: function (e) {
                    setTimeout(function () {
                        $('#ddlStatus').data('kendoDropDownList').select(function (dataItem) {
                            return dataItem.value === $scope.statusCd;
                        });
                        if ($('#ddlStatus').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                            $('#ddlStatus').data('kendoDropDownList').select(0);
                        }
                    });
                }
            });
    }

    function catEditor(container, options) {
        $('<input id="ddlCategory" required name="' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({
                dataTextField: "text",
                dataValueField: "value",
                autoBind: true,
                dataSource: catData,
                dataBound: function (e) {
                    setTimeout(function () {
                        $('#ddlCategory').data('kendoDropDownList').select(function (dataItem) {
                            return dataItem.value === $scope.catCd;
                        });
                        if ($('#ddlCategory').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                            $('#ddlCategory').data('kendoDropDownList').select(0);
                        }
                    });
                }
            });
    }

    function insertUpdDelHelpMaint(opt, options, rule) {
        var validFile = checkIfValidFile(options.data.doc_path, $("#ddlCategory").data("kendoDropDownList").value());
        if (validFile) {
            var res = checkIfDuplicate(options.data.DOC_ID || 0, options.data.POSITION, $("#ddlCategory").data("kendoDropDownList").value());
            if (res == "0") {
                $.ajax({
                    url: insertUpdDelHelpMaintAPI,
                    data: {
                        envId: Env,
                        operation: opt,
                        title: options.data.title,
                        docPath: options.data.doc_path,
                        status: $("#ddlStatus").data("kendoDropDownList").value(),
                        category: $("#ddlCategory").data("kendoDropDownList").value(),
                        docID: options.data.DOC_ID || 0,
                        POSITION: options.data.POSITION,
                        lastUpdatedBy: localStorageService.get("userProfileData").EmployeeId
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        if (result == "true") {
                            var grid = $("#helpMaintGrid").data("kendoGrid");
                            grid.dataSource.read();
                        }
                        else {
                            console.log(result);
                        }
                    },
                    error: function (result) {

                    }
                });
            }
            else if (res == "1") {
                showLssNotification($scope.Labels.LegalSolutionsSuite, $scope.Labels.HMTE_RuleAlreadyExists, 'danger');
            }
            else {
                console.log(res);
            }
        }
        else {
            var msg = '';
            switch ($("#ddlCategory").data("kendoDropDownList").value()) {
                case 'Help_LSS':
                    msg = '.html OR .htm';
                    break;
                case 'Help_Manual':
                    msg = '.pdf';
                    break;
                case 'Training':
                    msg = '.mp4';
                    break;
                default:
                    isValidFile = false;
            }
            showLssNotification("Legal Solutions Suite", $scope.Labels.HMTE_ValidExtMsg + msg + $scope.Labels.HMTE_format, 'warning');
        }
    }

    function ValidateField(input) {
        if (input.is("[data-bind='value:POSITION']") && !isInt(input.val())) {
            input.attr("data-maxlength-msg", $scope.Labels.HMTE_PosNumMsg);
            return false;
        }

        if (input.is("[data-bind='value:POSITION']") && (input.val() <= 0)) {
            input.attr("data-maxlength-msg", $scope.Labels.HMTE_PosGrtZero);
            return false;
        }

        if (input.is("[data-bind='value:POSITION']") && (input.val().length > 8)) {
            input.attr("data-maxlength-msg", $scope.Labels.HMTE_LenGrtEight);
            return false;
        }

        return true;
    }

    function ValidateFieldTitle(input) {
        if (input.is("[data-bind='value:title']") && (input.val() || "") == "") {
            input.attr("data-maxlengthTitle-msg", $scope.Labels.HMTE_TitleReqMsg);
            return false;
        }

        if (input.is("[data-bind='value:title']") && (input.val().length > 1000)) {
            input.attr("data-maxlengthTitle-msg", $scope.Labels.HMTE_LenValMsg);
            return false;
        }

        return true;
    }

    function ValidateFieldDocPath(input) {
        if (input.is("[data-bind='value:doc_path']") && (input.val() || "") == "") {
            input.attr("data-maxlengthDocPath-msg", $scope.Labels.HMTE_DocPathReq);
            return false;
        }

        if (input.is("[data-bind='value:doc_path']") && (input.val().length > 1000)) {
            input.attr("data-maxlengthDocPath-msg", $scope.Labels.HMTE_LenValMsg);
            return false;
        }

        return true;
    }

    function isInt(aValue) {
        if (!Number.isInteger(Number(aValue)))
            return false;
        return true;
    }

    function checkIfDuplicate(doc, pos, cat) {
        var boolRes = false;
        $.ajax({
            url: getDupCheckIndHelpMaintAPI,
            dataType: "json",
            data: {
                iEnvId: Env,
                docID: doc,
                POSITION: pos,
                category: cat,
            },
            async: false,
            cache: false,
            success: function (result) {
                boolRes = result;
            },
            error: function (result) {
            }
        });
        return boolRes;
    }

    function checkIfValidFile(doc, cat) {
        var tempArr = doc.split('.');
        var ext = tempArr[tempArr.length - 1];
        var isValidFile = false;
        switch (cat) {
            case 'Help_LSS':
                if (ext.toUpperCase() == 'HTML' || ext.toUpperCase() == 'HTM')
                    isValidFile = true;
                break;
            case 'Help_Manual':
                if (ext.toUpperCase() == 'PDF')
                    isValidFile = true;
                break;
            case 'Training':
                if (ext.toUpperCase() == 'MP4')
                    isValidFile = true;
                break;
            default:
                isValidFile = false;
        }
        return isValidFile;
    }

}]);
