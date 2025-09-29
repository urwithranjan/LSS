lssMvcApp.controllerProvider.register("SettlementStatusCtrl", ['$scope', '$compile', '$parse', 'commonLssService', function ($scope, $compile, $parse, commonLssService) {
    updateTokens();

    commonLssService.setTitle("Settlement Status");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmSettlement) != 'undefined')
        confirmLeavePage(event, $scope.frmSettlement.$dirty, commonLssService.getTarget())
    });
    var stmlntStsdata;
    var _matterId = localStorageService.get("MatterId");
    var _envid = localStorageService.get("userProfileData").EnvId;
    var _empid = localStorageService.get("userProfileData").EmployeeId;
    $scope.Claimantids;
    $("#SettlementStatusGrid").kendoGrid();
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.isGroupingShowed = false;
    $scope.hideLoading = true;
    $scope.ShowBracketInfoInSettlement = false;
    var systemParentCoOptions = commonLssService.getSystemParentCompanyOptions();
    if (systemParentCoOptions[0].ShowBracketInfoInSettlement == "Y") {
        $scope.ShowBracketInfoInSettlement = true;
    }
    LoadSettlementStatusScreen();

    function LoadSettlementStatusScreen() {
        $.ajax({
            url: getsettlementstatusdetailsAPI,
            data: {
                EnvId: _envid,
                MatterId: _matterId
            },
            dataType: "json",
            async: true,
            success: function (result) {

                
                stmlntStsdata = result;
                $scope.ClaimantsDataSource = new kendo.data.DataSource({
                    data: stmlntStsdata.SettlementClaimants.lstClaimants,
                });
                $scope.ClaimantSelectedItem = stmlntStsdata.SettlementClaimants.SelectedItem

                $scope.Claimantids = $scope.ClaimantSelectedItem;
                $("#author").val(localStorageService.get("userProfileData").LastName + ", " + localStorageService.get("userProfileData").FirstName);
                LoadSettlementStatusGrid.read();
               
                $scope.$apply();
                setTimeout(function () {
                    var CLMCOBCtrl = $('#ClaimantComboBox').data("kendoComboBox");
                    if ((CLMCOBCtrl !== undefined) && (CLMCOBCtrl !== null)) {
                        CLMCOBCtrl.select(0);
                    }
                    $scope.hideLoading = false;
                    $scope.$apply();
                }, 2000);
            },
            error: function (result) {
                console.log(result);
            }
        });
    };

    $scope.settlementStatusGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Settlement Status Grid Export', 'settlementStatusGrid'));
    
    var LoadSettlementStatusGrid = new kendo.data.DataSource({
        transport: {
            read: function (options) {
                if ($scope.Claimantids === undefined)
                    $scope.Claimantids = "0";

                if ($scope.Claimantids != undefined) {
                    $.ajax({
                        url: getsettlementstatusgridAPI,
                        async: true,
                        cache: false,
                        dataType: "json",
                        data: {
                            EnvId: _envid,
                            MatterId: _matterId,
                            Claimantid: $scope.Claimantids
                        },
                        success: function (result) {
                            options.success(result);
                        },
                        error: function (result) {
                            console.log(result);
                        }
                    });
                }
            },
            update: function (options) {
                var Discussion_With_Desc1 = 0;
                var Transaction_Type_Desc1 = "";
                var Bracket_Desc1 = 0;
                if (parseInt(options.data.Discussion_With_Desc) == options.data.Discussion_With_Desc) {
                    Discussion_With_Desc1 = options.data.Discussion_With_Desc;
                }
                else {
                    Discussion_With_Desc1 = options.data.Discussion_With_Id;
                }
                if (options.data.Transaction_Type_Desc.length==1) {
                    Transaction_Type_Desc1 = options.data.Transaction_Type_Desc;
                }
                else {
                    Transaction_Type_Desc1 = options.data.TransactionTypeCode;
                }

                if(parseInt (options.data.Bracket_Desc) == options.data.Bracket_Desc ){
                    Bracket_Desc1 = options.data.Bracket_Desc;
                }
                else {
                    Bracket_Desc1 = options.data.BracketId;
                }
                $.ajax({
                    url: updatesettlementstatusAPI,
                    async: false,
                    cache: false,
                    dataType: "json",
                    data: {
                        EnvId: _envid,
                        MatterId: _matterId,
                        ClaimantId: $scope.Claimantids,
                        TransAmt: options.data.TransactionAmnt,
                        TransDate: options.data.TransactionDate.toLocaleDateString("en-US"),
                        DwId: Discussion_With_Desc1,
                        TransType: Transaction_Type_Desc1,
                        AuthorID: _empid,
                        Notes: options.data.Settlement_Notes,
                        SettlementId: options.data.SettlementId,
                        Bracket: Bracket_Desc1
                    },
                    complete: function (e) {
                        LoadSettlementStatusGrid.read();

                    },
                    success: function (result) {
                        options.success(result);
                        localStorageService.add("cDirty", 'false');
                        showLssNotification('', $scope.Labels.SaveMsg, 'success');
                    },
                    error: function (result) {
                        console.log(result);
                    }
                });
                LoadSettlementStatusGrid.read();
            },
            create: function (options) {
                var bracketdesc = 0;
                if (options.data.Bracket_Desc != null) {
                    bracketdesc = options.data.Bracket_Desc.BracketId;
                }
                
                $.ajax({
                    url: insertsettlementstatusAPI,
                    async: false,
                    cache: false,
                    dataType: "json",
                    data: {
                        envId: _envid,
                        matterId: _matterId,
                        claimantId: $scope.Claimantids,
                        TransAmt: options.data.TransactionAmnt,
                        TransDate: options.data.TransactionDate.toLocaleDateString("en-US"),
                        dwId: options.data.Discussion_With_Desc.DWCodesID,
                        TransType: options.data.Transaction_Type_Desc.TranTypeCode,
                        AuthorID: _empid,
                        Notes: options.data.Settlement_Notes,
                        Bracket: bracketdesc
                    },
                    complete: function (e) {
                        LoadSettlementStatusGrid.read();
                    },
                    success: function (result) {
                        options.success(result);
                        localStorageService.add("cDirty", 'false');
                        showLssNotification('', $scope.Labels.SaveMsg, 'success');
                    },
                    error: function (result) {
                        console.log(result);
                    }
                });
                LoadSettlementStatusGrid.read();
            }
        },
        pageSize: $scope.settlementStatusGridOptions.pageable.pageSize,
        schema: {
            model: {
                id: "SettlementId",
                fields: {
                    TransactionDate: {
                        editable: true,
                        type: "date",
                        nullable: false,
                        validation: {
                            TranDate1: function (input) {
                                if (input.is("[name='TransactionDate']") && input.val() != "") {
                                    var d = kendo.parseDate(input.val(), "MM/dd/yyyy");
                                    input.attr("data-TranDate1-msg", "Transaction Date is not valid.");
                                    return d instanceof Date;
                                }
                                return true;
                            },
                            TranDate: function (input) {
                                if (input.is("[name='TransactionDate']") && input.val() != ""){
                                    input.attr("data-TranDate-msg", "Transaction Date cannot be a future date.");
                                    return new Date(input.val()) < new Date();
                                }
                                return true;
                            }
                        }
                    },
                    Discussion_With_Desc: { editable: true, nullable: true },
                    Transaction_Type_Desc: { editable: true, nullable: true },
                    Bracket_Desc: {
                        editable: $scope.ShowBracketInfoInSettlement, nullable: true},
                    TransactionAmnt: {
                        editable: true,
                        type: "number",
                        nullable: false,
                        validation: {
                            required: { message: "Transaction Amount is Required!" },
                            min: 0
                        } 
                    },
                    Settlement_Notes: { editable: true, nullable: true },
                }
            }
        }
    });

    $scope.settlementStatusGridOptions.dataSource = LoadSettlementStatusGrid;
    $scope.settlementStatusGridOptions.autoBind = true;
    $scope.settlementStatusGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.settlementStatusGridOptions.columns = [{ field: "TransactionDate", title: $scope.Labels.GridDate, format: "{0:MM/dd/yyyy}", editor: TransactionDateEditor },
            { field: "Discussion_With_Desc", title: $scope.Labels.GridDiscussion_With, editor: DWCodesDropdownEditor, minScreenWidth: mobileWidth },
            { field: "Transaction_Type_Desc", title: $scope.Labels.GridTranType, editor: TranTypeDropdownEditor, minScreenWidth: mobileWidth },
            { field: "Bracket_Desc", title: $scope.Labels.lblBracket, editor: BracketDropdownEditor, menu: $scope.ShowBracketInfoInSettlement ,minScreenWidth: mobileWidth },
            { field: "TransactionAmnt", title: $scope.Labels.GridAmount, format: "{0:c}", minScreenWidth: mobileWidth,format:"{0:n2}",attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright"} },
            { field: "Settlement_Notes", title: $scope.Labels.GridNotes, template: '<a href="##" ng-click="OpenNotes(#=SettlementId#, $event)">#=Settlement_Notes#</a>'},
            { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { name: "destroy", text: " " ,imageClass:"k-icon k-delete" }], title: ""}];

    $scope.settlementStatusGridOptions.editable = {
        mode: "popup",
        confirmation: false
    };

    $scope.settlementStatusGridOptions.cancel = function (e) {
        e.preventDefault();
        localStorageService.add("cDirty", 'false');
        if (localStorageService.get("cDirty") == 'true') {
            bootbox.dialog({
                message: $scope.Labels.lblCancelEvent,
                title: "Legal Solutions Suite",
                buttons: {
                    Yes: {
                        label: CommonLabels.Yes,
                        callback: function () {
                            localStorageService.add("cDirty", 'false');
                            LoadSettlementStatusGrid.read();
                        }
                    },
                    No: {
                        label: CommonLabels.No,
                        callback: function () {
                            localStorageService.add("cDirty", 'true');
                            event.stopPropagation();
                        }
                    }
                }
            });
        }
        else {
            LoadSettlementStatusGrid.read();
        }
    }

    $scope.settlementStatusGridOptions.edit = function (e) {
        e.container.parent().find('.k-window-title').text(e.model.isNew() ? $scope.Labels.lblSetAdd : $scope.Labels.blSetEdit);
        
        var Transaction = e.container.find("#Transaction").data("kendoComboBox");
        var DiscWith_Desc = e.container.find("#DiscWith_Desc").data("kendoComboBox");
        var TransactionDate = e.container.find("#TransactionDate").data("kendoDatePicker");
        var Bracket = e.container.find("#Bracket_Desc").data("kendoComboBox");
        
        if ($scope.ShowBracketInfoInSettlement == false) {
            e.container.find("label[for='Bracket_Desc']").parent().hide();
            e.container.find("span[ng-bind='dataItem.Bracket_Desc']").parent().hide();
        }
        $('.k-edit-field .k-input').on('keypress', function (e) {
            localStorageService.add("cDirty", 'true');
        });

        Transaction.bind("change", function () {
            localStorageService.add("cDirty", 'true');
        });
        
        DiscWith_Desc.bind("change", function () {
            localStorageService.add("cDirty", 'true');
        });
        
        TransactionDate.bind("change", function () {
            localStorageService.add("cDirty", 'true');
        });
        if ($scope.ShowBracketInfoInSettlement == true) {
            Bracket.bind("change", function () {
                localStorageService.add("cDirty", 'true');
            });
        }
       
        SetFocus('TransactionDate', 1000, 1);
    }
    $scope.settlementStatusGridOptions.dataBound = function (e) {
        commonLssService.CheckGrid('LSS Settlement Status Grid Export', 'settlementStatusGrid');
        if ($scope.ShowBracketInfoInSettlement == true) {
            this.showColumn("Bracket_Desc");
        }
        else {
            this.hideColumn("Bracket_Desc");
        }

        $(".k-delete").unbind('click');
        $(".k-delete").bind('click', function (event) {
            event.preventDefault();
            event.stopPropagation();
            var selectedrow = $(event.currentTarget).closest("td").closest("tr");
            var dataItem = $('#settlementStatusGrid').data('kendoGrid').dataItem(selectedrow);
            bootbox.dialog({
                message: $scope.Labels.DeleteWarning,
                title: $scope.Labels.MsgTitle,
                buttons: {
                    Yes: {
                        label: $scope.Labels.StaffMsg_Yes,
                        callback: function () {
                            $.ajax({
                                url: deletesettlementstatusAPI,
                                async: false,
                                cache: false,
                                dataType: "json",
                                data: {
                                    EnvId: _envid,
                                    SettlementId: dataItem.SettlementId
                                },
                                success: function (result) {
                                    showLssNotification('', $scope.Labels.DeleteMsg, 'success');
                                    LoadSettlementStatusGrid.read();
                                }
                            });
                        }
                    },
                    NO: {
                        label: $scope.Labels.StaffMsg_No
                    }
                }
            });

        });

    }

    $scope.OpenNotes = function (SettlementId, $event) {
        $event.preventDefault();
        localStorageService.add("StlmntId", SettlementId);
        var _url = returnAppUrl(true) + "/Views/Matter/Matter/Notes.html?POPUP=true";
        var params = { "popupIndicator": "POPUP" };
        commonLssService.setPopupParameters(params);
        commonLssService.showInModalWindow($("#addNotesDialog"), $scope.addNotesDialog, "Matter Notes", _url, $(window).width() - 600 + "px", $(window).height() - 200 + "px", null, null);
        $("#addNotesDialog").data("kendoWindow").bind("close", function (e) {
            localStorageService.add("cDirty", 'false');
            if (localStorageService.get("cDirty") == 'true') {
                e.preventDefault();
                bootbox.dialog({
                    message: "Are you sure you want to leave?",
                    title: "Legal Solutions Suite",
                    buttons: {
                        Yes: {
                            label: CommonLabels.Yes,
                            callback: function () {
                                localStorageService.add("cDirty", 'false');
                                $("#addNotesDialog").data("kendoWindow").close();
                            }
                        },
                        No: {
                            label: CommonLabels.No,
                            callback: function () {
                                localStorageService.add("cDirty", 'true');
                            }
                        }
                    }
                });
            }
        });
    };

    function TranTypeDropdownEditor(container, options) {
        $('<input name="Transaction_Type_Desc" id="Transaction" required data-required-msg="Transaction type is required!" data-text-field="TranTypeDesc" data-value-field="TranTypeCode" data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoComboBox({
                autoBind: true,
                dataTextField: "TranTypeDesc",
                dataValueField: "TranTypeCode",
                dataSource: stmlntStsdata.SettlementTranTypes.lstTranTypes
            });
        setReqAtt("TRANSACTION_TYPE_DESC");
    }

    function DWCodesDropdownEditor(container, options) {
        $('<input name="Discussion_With_Desc" id="DiscWith_Desc" required data-required-msg="Discussion with code is required!" data-text-field="DWCodesDesc" data-value-field="DWCodesID" data-bind="value:' + options.field + '"/>')
          .appendTo(container)
            .kendoComboBox({
                autoBind: true,
                dataTextField: "DWCodesDesc",
                dataValueField: "DWCodesID",
                dataSource: stmlntStsdata.SettlementDWCodes.lstDWCodes
            });
        setReqAtt("DISCUSSION_WITH_DESC");
    }

    function BracketDropdownEditor(container, options) {
        $('<input name="Bracket_Desc" id="Bracket_Desc" required data-required-msg="Bracket is required!" data-text-field="BracketDesc" data-value-field="BracketId" data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoComboBox({
                autoBind: true,
                dataTextField: "BracketDesc",
                dataValueField: "BracketId",
                dataSource: stmlntStsdata.SettlementBracket.lstBrackets
            });
        setReqAtt("BRACKET_DESC");
    }

    function TransactionDateEditor(container, options) {
        $('<input id="TransactionDate" name="TransactionDate" required data-required-msg="Transaction date is required!" data-text-field="' + options.field + '" data-value-field="' + options.field + '" data-bind="value:' + options.field + '" data-format="' + options.format + '"/>').appendTo(container).kendoDatePicker();
        $('<span class="k-invalid-msg" data-for="TransactionDate"></span>').appendTo(container);
        setReqAtt("TRANSACTIONDATE");
    }

    $scope.ClmntComboBoxOnChange = function () {
        var ClaimantComboBox = $('#ClaimantComboBox').data("kendoComboBox");
        $scope.Claimantids = ClaimantComboBox.value();
        LoadSettlementStatusGrid.read();
        $scope.$apply();
    }

    $scope.CancelClick = function () {
        $(".vwpanel").find(".vwpanel-close").trigger("click");
    }

    function setReqAtt(strFor){
        angular.forEach($('.k-edit-form-container').find('label'), function (val, key) {
            if (val.attributes[0].value.toUpperCase() == strFor)
                val.className = "requiredFieldLabel";
        });
    }
}]);