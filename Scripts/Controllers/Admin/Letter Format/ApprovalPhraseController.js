
lssMvcApp.controllerProvider.register("ApprovalPhraseCtrl", ['$scope', 'commonLssService', '$http', function ($scope, commonLssService, $http) {
    updateTokens();

    commonLssService.setTitle("Approval Phrase");

    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    var gridDivId = 0;
    var gridLobCd = ' ';
    var gridDivOfc = 0;
    var ddlDivId = 0;
    var ds;
    var lobCd = ' ';
    var divId = 0;
    var preventAction = false;

    $scope.Labels = commonLssService.getCurrentLabels();

    $scope.SearchData = {
        divisionID: 0, divisonLOB: '', divisonOffice:0
    }

    gridDivId = $scope.SearchData.divisionID;
    gridLobCd = $scope.SearchData.divisonLOB;
    gridDivOfc = $scope.SearchData.divisonOffice


    $scope.Search = function () {

        gridDivId = $scope.SearchData.divisionID;
        gridLobCd = $scope.SearchData.divisonLOB;
        gridDivOfc = $scope.SearchData.divisonOffice;
        var grid = $("#approvalPhraseHomeGrid").data("kendoGrid")
        grid.dataSource.read();

    }

    $scope.approvalHomeGridOptions = jQuery.extend({
    }, commonLssService.lssGridConfig('LSS Approval Phrase Grid Export', 'approvalPhraseHomeGrid'));

    $scope.LoadApprovalLetterGrid = new kendo.data.DataSource({
        change: function (e) {
            ds = $("#approvalPhraseHomeGrid").data('kendoGrid').dataSource;

            if (e.action == "itemchange") {
                var dataItem = ds.getByUid(e.items[0].uid);
                divId = dataItem.DivisionSearch.DivisionID;
                // ds.transport.update(dataItem);
            }
        },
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
                    url: getApprovalPhraseDataAPI,
                    dataType: "json",
                    data: {
                        envId: Env,
                        divId: gridDivId,
                        lobCd: gridLobCd
                    },

                    async: true,
                    cache: false,
                    success: function (result) {

                        options.success(result);
                    },
                    error: function (result) {

                    }
                });
            },
            create: function (options) {
                var phaseDes = options.data.phraseDesc;
                lobCd = $("#LawFirmLOB").data("kendoDropDownList").value();
                divId = $("#DivisionSearch").data("kendoDropDownList").value();
                preventAction = false;

                $.ajax({
                    url: insertApprovalPhraseAPI,
                    data: {
                        envId: Env,
                        PhraseDesc: phaseDes,
                        lobCd: lobCd,
                        divId: divId
                    },
                    async: false,
                    cache: false,
                    success: function (result) {

                        var grid = $("#approvalPhraseHomeGrid").data("kendoGrid")
                        grid.dataSource.read();
                    },
                    error: function (result) {
                        if (result.responseText.indexOf("Violation of UNIQUE KEY constraint") !== -1 || result.responseText.indexOf("An error has occurred") !== -1) {
                            bootbox.alert({
                                message: $scope.Labels.AdminApprovalFormError + '<br />' + '<br />' + "\u2022" + $scope.Labels.AdminApprovalFormDuplicateChk,
                                title: "Error"
                            });
                        }
                    }
                });
                //}

            },
            update: function (options) {
                preventAction = false;
                var phaseDes = options.data.phraseDesc;
                lobCd = $("#LawFirmLOB").data("kendoDropDownList").value();
                var appPhaseId = options.data.APPROVAL_PHRASE_ID;
                divId = $("#DivisionSearch").data("kendoDropDownList").value();
                $.ajax({
                    url: updateApprovalPhraseDataAPI,

                    data: {
                        envId: Env,
                        newPhraseDesc: phaseDes,
                        Lobcd: lobCd,
                        approvalPhraseId: appPhaseId,
                        divId: divId
                    },
                    async: false,
                    cache: false,
                    success: function (result) {

                        var grid = $("#approvalPhraseHomeGrid").data("kendoGrid")
                        grid.dataSource.read();
                    },
                    error: function (result) {
                        if (result.responseText.indexOf("Violation of UNIQUE KEY constraint") !== -1 || result.responseText.indexOf("An error has occurred") !== -1) {
                            bootbox.alert({
                                message: $scope.Labels.AdminApprovalFormError + '<br />' + '<br />' + "\u2022" + $scope.Labels.AdminApprovalFormDuplicateChk,
                                title: "Error"
                            });
                        }
                    }
                });

            },

        },

        schema: {
            model: {
                id: "APPROVAL_PHRASE_ID",
                fields: {
                    APPROVAL_PHRASE_ID: {
                        type: "number"
                    },
                    phraseDesc: {
                        validation: {
                            required: {
                                message: "Phrase Description is required."
                            }
                        }
                    },
                    DivisionSearch: {
                        defaultValue: {
                            DivisionID: 0, Division: "All"
                        }
                    },
                    LawFirmLOB: {
                        defaultValue: {
                            LawFirmLOBTypeId: ' ', LawFirmLOBTypeDesc: "All"
                        }
                    }
                }
            }
        },
        pageSize: $scope.approvalHomeGridOptions.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation

            if (preventAction) {
                e.preventDefault();
            }
        },

    });

    $scope.approvalHomeGridOptions.dataSource = $scope.LoadApprovalLetterGrid;
    $scope.approvalHomeGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.approvalHomeGridOptions.dataBound = datalength;


    $scope.approvalHomeGridOptions.autobind = true;
    $scope.approvalHomeGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };
    $scope.approvalHomeGridOptions.columns = [

            {
                field: "APPROVAL_PHRASE_ID", title: "APPROVAL PHRASE ID", hidden: true, menu: false
            },
            {
                field: "phraseDesc", title: $scope.Labels.AdminApprovalLabelPhrase
            },
            {
                field: "DivisionSearch.Division", title: $scope.Labels.AdminApprovalLabelDivision, editor: divisionDropDownEditor, template: "#=DivisionSearch.Division#"
            },
            {
                field: "LawFirmLOB.LawFirmLOBTypeDesc", title: $scope.Labels.AdminApprovalLabelLOB, editor: LOBDropDownEditor, template: "#=LawFirmLOB.LawFirmLOBTypeDesc#"
            },
            {
                field: "DivisionID", title: "DIVISION ID", template: "#=DivisionSearch.DivisionID#", hidden: true, menu: false
            },
            {
                field: "LawFirmLOBTypeId", title: "LOB CD", template: "#=LawFirmLOB.LawFirmLOBTypeId#", hidden: true, menu: false
            },
            {
                command: [{
                    name: "edit", text: {
                        edit: " ", cancel: " ", update: " "
                    }
                }, {
                    text: " ", imageClass: "k-icon k-delete", click: deleteItem
                }], title: "", width: "100px", menu: false
            }
    ];
    $scope.approvalHomeGridOptions.saveChanges = function () {
        preventAction = false;
    };
    $scope.approvalHomeGridOptions.cancel = function () {
        preventAction = false;
    };
  

    function datalength(kendoEvent) {
        preventAction = false;
        commonLssService.CheckGrid('LSS Approval Phrase Grid Export', 'approvalPhraseHomeGrid');
    }

    function deleteItem(e) {
        if (e)
            e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.AdminApprovalDelete + dataItem.phraseDesc,
            title: "Alert",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                       
                        var appPhaseId = dataItem.APPROVAL_PHRASE_ID;
                        $.ajax({
                            url: deleteApprovalPhraseAPI,
                            data: {
                                envId: Env,
                                approvalPhraseId: appPhaseId

                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#approvalPhraseHomeGrid").data("kendoGrid")
                                grid.dataSource.read();
                            },
                            error: function (result) {
                                result;
                            }
                        });
                    }
                },
                No: {
                    label: "No",
                    callback: function () {
                       
                    }
                }
            }
        });

    }

 

    function divisionDropDownEditor(container, options) {
        ddlDivId = options.model.DivisionSearch.DivisionID;

        $('<input id="DivisionSearch" required name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: true,
                                dataTextField: "Division",
                                dataValueField: "DivisionID",
                                serverFiltering: true,
                                change: function () {
                                    loadLOB()

                                },
                                dataSource: {
                                    transport: {
                                        read: {
                                            url: getLetterFormatDivisionDataAPI,
                                            data: {
                                                Envid: Env,
                                                Empid: EmployeeId
                                            }

                                        }
                                    },

                                    requestEnd: function (e) {
                                        e.response.unshift({
                                            Division: "All", DivisionID: "0"
                                        });
                                    }

                                },
                                dataBound: function (e) {
                                    setTimeout(function () {
                                        $('#DivisionSearch').data('kendoDropDownList').select(function (dataItem) {
                                            return dataItem.DivisionID === $scope.divIdVal;
                                        });
                                        if ($('#DivisionSearch').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                            $('#DivisionSearch').data('kendoDropDownList').select(0);
                                        }
                                    });
                                }
                            });
        //container.css("overflow", "visible");
        //container.closest(".k-grid-content").css("overflow", "visible");
    }


    function loadLOB(e) {
        var parentdivId = $("#DivisionSearch").val();
        var child = $('#LawFirmLOB').data().kendoDropDownList;
        child.enable(true);
        $("#LawFirmLOB").val("").data("kendoDropDownList").text("");

        var opportunity = $("#LawFirmLOB").data("kendoDropDownList");
        opportunity.dataSource.read({
            Envid: Env,
            Divid: parentdivId
        });


    }

    $scope.approvalHomeGridOptions.edit = function (e) {
        preventAction = true;
        $('#approvalPhraseHomeGrid').delegate('tr:last .k-invalid', 'focusout', function () {
            e.container.closest(".k-grid-content").css("padding-bottom", "27px");
        });
        $scope.deval = e.model.LawFirmLOB.LawFirmLOBTypeDesc;
        $scope.divIdVal = e.model.DivisionSearch.DivisionID;
    }


    function LOBDropDownEditor(container, options) {
        $('<input id="LawFirmLOB" name="' + options.field + '"/>')
            .appendTo(container)
            .kendoDropDownList({

                dataTextField: "LawFirmLOBTypeDesc",
                dataValueField: "LawFirmLOBTypeId",
                autoBind: true,
                serverFiltering: true,
                dataSource: {
                    transport: {
                        read: {
                            url: getLetterFormaLOBDataAPI,
                            data: {
                                Envid: Env,
                                Divid: ddlDivId
                            }

                        }
                    },
                    requestEnd: function (e) {
                        e.response.unshift({
                            LawFirmLOBTypeDesc: "All", LawFirmLOBTypeId: ' '
                        });

                    }
                },
                //dataSource: [{ LawFirmLOBTypeDesc: "All", LawFirmLOBTypeId: 0 }],
                dataBound: function (e) {
                    setTimeout(function () {
                        $('#LawFirmLOB').data('kendoDropDownList').select(function (dataItem) {
                            return dataItem.LawFirmLOBTypeDesc === $scope.deval;
                        });
                        if ($('#LawFirmLOB').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                            $('#LawFirmLOB').data('kendoDropDownList').select(0);
                        }
                    });
                }
            });
    }


}]);